const SECTION_COORDINATES = {"F1":[0.284,0.18],
"F2":[0.375,0.18],
"F3":[0.454,0.18],
"F4":[0.528,0.18],
"F5":[0.60,0.18],
"F6":[0.678,0.18],
"F7":[0.766,0.18],
"F8":[0.314,0.302],
"F9":[0.383,0.339],
"F10":[0.456,0.339],
"F11":[0.53,0.339],
"F12":[0.605,0.339],
"F13":[0.68,0.339],
"F14":[0.744,0.29],
"F15":[0.424,0.459],
"F16":[0.626,0.459],"T01":[0.67,0.57],"T02":[0.63,0.63],"T03":[0.57,0.67],"T04":[0.49,0.67],"T05":[0.41,0.66],"T06":[0.34,0.63],"T07":[0.3,0.57],"T11":[0.7,0.6],"T12":[0.65,0.66],"T13":[0.6,0.7],"T14":[0.55,0.72],"T15":[0.36,0.69],"T16":[0.32,0.66],"T17":[0.28,0.61],"101":[0.85,0.33],"102":[0.83,0.37],"103":[0.8,0.4],"104":[0.78,0.44],"105":[0.75,0.48],"106":[0.72,0.52],"107":[0.71,0.57],"108":[0.28,0.52],"109":[0.26,0.48],"110":[0.23,0.45],"111":[0.2,0.42],"112":[0.17,0.39],"113":[0.15,0.36],"114":[0.14,0.33],"201":[0.86,0.43],"202":[0.83,0.47],"203":[0.8,0.51],"204":[0.77,0.55],"205":[0.74,0.59],"206":[0.24,0.56],"207":[0.21,0.52],"208":[0.18,0.48],"209":[0.15,0.45],"210":[0.13,0.42],"301":[0.84,0.55],"302":[0.82,0.58],"303":[0.79,0.62],"304":[0.76,0.66],"305":[0.73,0.7],"306":[0.7,0.74],"307":[0.67,0.78],"308":[0.64,0.81],"309":[0.61,0.84],"310":[0.57,0.86],"311":[0.53,0.87],"312":[0.49,0.87],"313":[0.44,0.86],"314":[0.39,0.84],"315":[0.35,0.81],"316":[0.32,0.78],"317":[0.29,0.74],"318":[0.26,0.7],"319":[0.23,0.66],"320":[0.2,0.62],"321":[0.18,0.58],"322":[0.16,0.55],"401":[0.87,0.57],"402":[0.84,0.62],"403":[0.81,0.67],"404":[0.78,0.72],"405":[0.75,0.77],"406":[0.72,0.81],"407":[0.68,0.85],"408":[0.64,0.89],"409":[0.6,0.92],"410":[0.56,0.94],"411":[0.52,0.95],"412":[0.48,0.95],"413":[0.44,0.94],"414":[0.4,0.92],"415":[0.36,0.89],"416":[0.32,0.85],"417":[0.29,0.81],"418":[0.26,0.77],"419":[0.23,0.73],"420":[0.2,0.69],"421":[0.18,0.65],"422":[0.16,0.61],"423":[0.14,0.57],"424":[0.12,0.53]};
// 1) Supabase 프로젝트 생성 후 Project URL과 anon key를 입력하세요.
const SUPABASE_URL = "https://zfqgfwqhguvasfuzdmch.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_sy3PI_XW6wv7BT8YjpVA7A_N6PssIKQ";
const coords = SECTION_COORDINATES;
const sections = Object.keys(coords);
const $ = id => document.getElementById(id);
const clientReady = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("YOUR_");
const db = clientReady ? window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY) : null;
$("sections").innerHTML = sections.map(s=>`<option value="${s}">`).join("");
const layer = document.createElement("div"); layer.className="pin-layer"; $("pins").appendChild(layer);
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function nicknameColor(name) {
  const colors = [
    "#ee36a6", "#3987e8", "#24a879",
    "#ed8b32", "#9461d9", "#e05252",
    "#159da8", "#c45b91", "#829b32",
    "#6375d6"
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
function toast(msg){$("toast").textContent=msg;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",2800);}
let editingSeatId = null;
let seatsCache = [];
async function loadSeats(){
 if(!db){$("count").textContent="등록 좌석 — 데이터베이스 연결 필요";$("seatList").innerHTML='<p class="empty">공유 기능을 활성화하려면 README의 Supabase 설정을 먼저 완료해 주세요.</p>';return;}
 const {data,error}=await db.from("seats").select("*").order("created_at",{ascending:false});
 if(error){$("seatList").innerHTML='<p class="empty">좌석을 불러오지 못했습니다. Supabase 설정을 확인해 주세요.</p>';return;}
 $("count").textContent=`등록 좌석 ${data.length}개`;
 seatsCache = data;
 layer.innerHTML="";
 data.forEach(s=>{
 const p=coords[s.section]; if(!p)return;
 const b=document.createElement("button");
b.className="pin pin-with-name";
b.style.left=(p[0]*100)+"%";
b.style.top=(p[1]*100)+"%";
b.title=`${s.nickname} · ${s.section}구역 ${s.row_label}열 ${s.seat_number}번`;
b.setAttribute("aria-label",b.title);
const color = nicknameColor(s.nickname);
b.innerHTML=`<span class="pin-dot" style="background:${color}"></span><span class="pin-name" style="background:${color}">${safe(s.nickname)}</span>`;
b.onclick=()=>toast(b.title);
layer.appendChild(b); });
$("seatList").innerHTML=data.length?data.map(s=>`
<div class="seat">
  <div>
    <strong>${safe(s.nickname)}</strong><br>
    <small>${safe(s.show_date||"날짜 미선택")}</small>
  </div>
  <div>${safe(s.section)}구역 · ${safe(s.row_label)}열 · ${safe(s.seat_number)}번</div>
  <button type="button" class="edit-seat" data-id="${safe(s.id)}">수정</button>
  <button type="button" class="delete-seat" data-id="${safe(s.id)}">삭제</button>
</div>`).join(""):'<p class="empty">아직 등록된 좌석이 없어요. 첫 좌석을 등록해 보세요!</p>';
}
$("seatList").addEventListener("click", async e => {
  const deleteBtn = e.target.closest(".delete-seat");

  if (deleteBtn) {
    const id = deleteBtn.dataset.id;

    if (!confirm("이 좌석 정보를 삭제할까요?")) return;

    deleteBtn.disabled = true;

    const { error } = await db.from("seats").delete().eq("id", id);

    if (error) {
      alert("삭제에 실패했어요.");
      deleteBtn.disabled = false;
      return;
    }

    if (String(editingSeatId) === String(id)) {
      editingSeatId = null;
      $("seatForm").reset();
      $("seatForm").querySelector("button[type='submit']").textContent = "좌석 등록하기";
    }

    $("formMsg").textContent = "좌석 정보가 삭제됐어요.";
    await loadSeats();
    return;
  }

  const btn = e.target.closest(".edit-seat");
  if (!btn) return;

  const seat = seatsCache.find(s => String(s.id) === btn.dataset.id);
  if (!seat) return;

  editingSeatId = seat.id;
  $("nickname").value = seat.nickname;
  $("section").value = seat.section;
  $("row").value = seat.row_label;
  $("number").value = seat.seat_number;
  $("showDate").value = seat.show_date || "";

  $("seatForm").querySelector("button[type='submit']").textContent = "수정 저장";
  $("formMsg").textContent = "정보를 수정한 뒤 저장해 주세요.";
});
$("seatForm").addEventListener("submit",async e=>{
 e.preventDefault(); if(!db){$("formMsg").textContent="공유 등록을 시작하려면 먼저 Supabase 설정이 필요해요. README를 확인해 주세요.";return;}
 const entry={nickname:$("nickname").value.trim(),section:$("section").value.trim().toUpperCase(),row_label:$("row").value.trim(),seat_number:$("number").value.trim(),show_date:$("showDate").value||null};
 if(!coords[entry.section]){$("formMsg").textContent="좌석 배치도에 없는 구역이에요. 구역명을 확인해 주세요.";return;}
 const btn=e.submitter;btn.disabled=true;btn.textContent="등록 중...";
 const {error}=editingSeatId
 ? await db.from("seats").update(entry).eq("id",editingSeatId)
 : await db.from("seats").insert(entry);
 btn.disabled=false;
btn.textContent=editingSeatId ? "수정 저장" : "좌석 등록하기";
 if(error){$("formMsg").textContent=error.code==="23505"?"이미 등록된 좌석이에요. 구역·열·번호를 확인해 주세요.":"등록에 실패했어요. 입력값을 확인해 주세요.";return;}
 editingSeatId = null;
$("seatForm").querySelector("button[type='submit']").textContent="좌석 등록하기";
 $("seatForm").reset();
$("formMsg").textContent="정보가 저장됐어요!";
await loadSeats(); 
});
$("refresh").onclick=loadSeats;
if(db){loadSeats();db.channel("seat-updates").on("postgres_changes",{event:"*",schema:"public",table:"seats"},loadSeats).subscribe();}
else loadSeats();
