#!/usr/bin/env python3
"""Hands the current state of the cluster to the portfolio container.

Runs as root on the Proxmox VE node that hosts the container, once a minute
(portfolio-live.timer). The container never talks to Proxmox VE: it only
receives a small file, so there is no API token to keep in it.

    portfolio-live.py            collect and write the file into the container
    portfolio-live.py --print    collect and show it, write nothing

What leaves this machine: "running" or "stopped" per guest id, and rounded
numbers. No names, addresses or versions. Only the Python standard library and
tools that Proxmox VE (pvesh, pct) and NUT (upsc) already bring are used.
"""
import glob
import json
import os
import socket
import subprocess
import sys
import time

CONTAINER = os.environ.get("PORTFOLIO_CT", "103")
# /run is kept in memory, so a write every minute does not wear the disk.
# Written next to it first and renamed, so the site never reads half a file.
RECEIVE = "umask 022; cat > /run/portfolio-live.new && mv /run/portfolio-live.new /run/portfolio-live.json"


def run(*command, text=None):
    return subprocess.run(
        command, check=True, input=text, stdout=subprocess.PIPE, text=True, timeout=20
    ).stdout


# upsc says this on every call when no certificates are set up. Nothing is wrong then.
UPSC_NOISE = "Init SSL without certificate database"


def upsc(*arguments):
    """Runs upsc and passes on what it complains about, except for the line above."""
    result = subprocess.run(("upsc", *arguments), capture_output=True, text=True, timeout=20)
    for line in result.stderr.splitlines():
        if line.strip() != UPSC_NOISE:
            print(line, file=sys.stderr)
    result.check_returncode()
    return result.stdout


def percent(fraction):
    return max(0, min(100, round(fraction * 100)))


def guest_states(resources):
    """Guests by id. One whose state is not known is left out."""
    online = {r["node"]: r["status"] for r in resources if r["type"] == "node"}
    states = {}
    for guest in resources:
        if guest["type"] not in ("lxc", "qemu") or guest.get("template"):
            continue
        # The last known state of a guest outlives its node for a few minutes.
        if online.get(guest["node"]) == "offline":
            states[str(guest["vmid"])] = "stopped"
        elif guest["status"] in ("running", "stopped"):
            states[str(guest["vmid"])] = guest["status"]
    return states


def package_temperature(root="/sys/class/hwmon"):
    """The CPU package in whole degrees Celsius (coretemp driver), or None."""
    for name_file in glob.glob(f"{root}/hwmon*/name"):
        try:
            with open(name_file, encoding="ascii") as file:
                if file.read().strip() != "coretemp":
                    continue
            with open(f"{os.path.dirname(name_file)}/temp1_input", encoding="ascii") as file:
                return round(int(file.read()) / 1000)
        except (OSError, ValueError):
            continue
    return None


def ups_load():
    """Load of the first UPS that NUT knows on this machine in percent, or None."""
    try:
        names = upsc("-l").split()
        return max(0, round(float(upsc(names[0], "ups.load")))) if names else None
    except (OSError, ValueError, subprocess.SubprocessError):
        return None


def snapshot(resources, node, uptime_seconds, temperature, load, now):
    cpu = {
        r["node"]: percent(r.get("cpu", 0))
        for r in resources
        if r["type"] == "node" and r["status"] == "online"
    }
    host = {"cpu": cpu[node], "days": int(uptime_seconds // 86400)}
    if temperature is not None:
        host["temp"] = temperature
    if load is not None:
        host["ups"] = load
    return {
        "at": int(now),
        "guests": guest_states(resources),
        "busiest": max(cpu.values()),
        "host": host,
    }


def main():
    with open("/proc/uptime", encoding="ascii") as file:
        uptime_seconds = float(file.read().split()[0])
    data = json.dumps(
        snapshot(
            json.loads(run("pvesh", "get", "/cluster/resources", "--output-format", "json")),
            socket.gethostname().split(".")[0],
            uptime_seconds,
            package_temperature(),
            ups_load(),
            time.time(),
        )
    )
    if "--print" in sys.argv[1:]:
        print(data)
        return
    # Not "pct push": that one adds an entry to the task log on every run.
    run("pct", "exec", CONTAINER, "--keep-env", "0", "--", "sh", "-c", RECEIVE, text=data)


if __name__ == "__main__":
    main()
