# SPX Discord Tracking Bot (API)

Bot Discord theo doi don SPX qua API va cho phep dang ky ma ngay tren Discord bang slash command.

## 1) Cai dat

```bash
npm install
```

## 2) Cau hinh

Tao file `.env` tu `.env.example` (chi 4 dong):

- `DISCORD_TOKEN`: bat buoc
- `MONGODB_URI`: bat buoc neu muon luu ma tracking len MongoDB
- `POLL_INTERVAL_MINUTES`: chu ky check API
- `SPX_LANGUAGE_CODE`: ngon ngu tra cuu, mac dinh `vi`

Bien tuy chon (neu can):

- `DISCORD_GUILD_ID`: de slash command xuat hien ngay trong 1 server
- `MONGODB_DB_NAME`: mac dinh `spxbottracking`
- `MONGODB_CONFIG_COLLECTION`: mac dinh `bot_config`

Luu y: channel thong bao va ma van don duoc dang ky ngay trong Discord bang lenh `/setchannel` va `/reg`.

## 3) Quyen Bot tren Discord

Invite bot voi scope:

- `bot`
- `applications.commands`

Va cap quyen gui tin nhan o channel muon thong bao.

## 4) Chay bot

```bash
npm start
```

## 5) Lenh tren Discord

- `/setchannel`: dat channel hien tai lam noi gui thong bao
- `/reg code:SPX...`: dang ky ma van don
- `/unreg code:SPX...`: huy theo doi
- `/list`: xem danh sach ma dang theo doi
- `/check [code]`: check nhanh trang thai hien tai

Bot luu du lieu:

- MongoDB (`bot_config`): danh sach ma dang theo doi + channel thong bao
- `data/state.json`: fingerprint trang thai de chi bao khi co thay doi

## 6) Cau truc source

- `src/index.js`: bootstrap Discord client + scheduler
- `src/commands/`: moi slash command 1 file rieng
- `src/services/tracking.js`: goi SPX API + format status
- `src/services/storage.js`: doc/ghi config va state
- `src/services/checker.js`: polling va gui thong bao khi co thay doi
