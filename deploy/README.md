# 鯖の今の状態をページに出す

トップの部屋のランプと猫、フッターの「このページを返した Dell」は、実際の状態で動く。
Dell（Proxmox VE のホスト）で `portfolio-live.py` が 1 分ごとに状態を集め、ポートフォリオの CT に
小さなファイルとして渡す。サイトは `/api/live` でそのファイルを読むだけ。

```
Dell: portfolio-live.timer（1 分ごと）
  pvesh … 全ノードと CT / VM の状態、CPU
  /sys  … Dell の CPU 温度
  upsc  … UPS の負荷（NUT が答えるときだけ）
    └─ pct exec → CT の /run/portfolio-live.json → server.ts の /api/live
```

この向きにした理由:

- 公開している CT に、Proxmox VE や Zabbix の API トークンも、そこへ届く経路も持たせずに済む
- CPU 温度は Proxmox VE の API では取れないので、どのみちホスト側で読む必要がある
- 訪問者が何人いても、鯖への問い合わせは 1 分に 1 回

CT に渡るのは、ID ごとの `running` / `stopped` と丸めた数字だけ。`/api/live` はさらに、
`public/data/infrastructure.json` に載せている ID だけに絞る。名前や IP アドレスは出さない。

## 入れ方（Dell の root で）

```bash
cd "$(mktemp -d)"
curl -fsSL --remote-name-all https://raw.githubusercontent.com/warasugitewara/Portfolio/main/deploy/portfolio-live.{py,service,timer}
install -m 755 portfolio-live.py /usr/local/sbin/
portfolio-live.py --print   # 集めた内容を見るだけ。どこにも書かない

install -m 644 portfolio-live.service portfolio-live.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now portfolio-live.timer
```

CT の中で `curl -s http://127.0.0.1:3000/api/live` の `machines` が `null` でなければ動いている。

- ポートフォリオの CT が 103 でないときは、`systemctl edit portfolio-live.service` で
  `[Service]` に `Environment=PORTFOLIO_CT=番号` を足す。
- うまくいかないときは `journalctl -u portfolio-live.service`。

## 止め方

```bash
systemctl disable --now portfolio-live.timer
```

ファイルが 3 分更新されないと `/api/live` の `machines` は `null` になり、ページは `infrastructure.json` に
書いてある状態に戻る。ホストが答えないときも同じ。

## 部屋の昼と夜

絵の昼夜は、サイトのサーバーが日の出と日の入りを計算して決める。Dell の設定が無くても動く。
場所を変えるときは、CT の中で次のように置く（`緯度,経度`、整数に丸めて使う）。無ければ東京。

```bash
mkdir -p /etc/systemd/system/portfolio.service.d
printf '[Service]\nEnvironment=PORTFOLIO_SKY=36,140\n' > /etc/systemd/system/portfolio.service.d/sky.conf
systemctl daemon-reload && systemctl restart portfolio.service
```

昼夜が変わる時刻からおおよその場所は計算できるので、値は粗いままにする。

## 決まりごと

- ノードが落ちたら、その上の CT / VM は消灯する。状態が分からないだけの CT / VM は JSON の記載どおり。
- どれかのノードの CPU が 60% 以上になると猫が起き、45% を切ると寝る（`liveStatus.ts`）。
