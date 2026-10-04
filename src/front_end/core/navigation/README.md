# core/navigation/

- `SceneNavigator.ts` — `go(key, params)`, `openOverlay(key, params)`, `closeOverlay(key)`
- `navigationTypes.ts` — map `SceneKey → params` แบบ typed (เช่น run ต้องการ mapId/characterId)

เหตุผล: ข้ามหน้าด้วย string ทำให้ params หลุด type และหาที่เรียกยาก — รวมที่เดียวเพื่อ debug/grep ง่าย
