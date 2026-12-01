const SECTION_COORDINATES = {
const SECTION_COORDINATES = {
  "F1":[0.284,0.20],"F2":[0.375,0.20],"F3":[0.454,0.20],"F4":[0.528,0.20],
  "F5":[0.60,0.20],"F6":[0.678,0.20],"F7":[0.766,0.20],
  "F8":[0.314,0.322],"F9":[0.383,0.359],"F10":[0.456,0.359],
  "F11":[0.53,0.359],"F12":[0.605,0.359],"F13":[0.68,0.359],
  "F14":[0.744,0.31],"F15":[0.424,0.479],"F16":[0.626,0.479],

  "T01":[0.711,0.553],"T02":[0.655,0.631],"T03":[0.597,0.694],
  "T04":[0.50,0.701],"T05":[0.416,0.697],"T06":[0.348,0.655],
  "T07":[0.292,0.557],"T11":[0.742,0.568],"T12":[0.692,0.646],
  "T13":[0.625,0.714],"T14":[0.55,0.72],"T15":[0.397,0.72],
  "T16":[0.331,0.678],"T17":[0.29,0.60],

  "101":[0.90,0.19],"102":[0.87,0.26],"103":[0.84,0.31],
  "104":[0.81,0.37],"105":[0.78,0.43],"106":[0.75,0.49],
  "107":[0.74,0.56],"108":[0.25,0.57],"109":[0.22,0.51],
  "110":[0.19,0.46],"111":[0.16,0.40],"112":[0.13,0.34],
  "113":[0.11,0.28],"114":[0.11,0.20],

  "201":[0.91,0.31],"202":[0.88,0.38],"203":[0.85,0.44],
  "204":[0.82,0.51],"205":[0.79,0.57],
  "206":[0.21,0.61],"207":[0.18,0.55],"208":[0.15,0.49],
  "209":[0.12,0.43],"210":[0.10,0.36],

  "301":[0.95,0.43],"302":[0.92,0.48],"303":[0.89,0.54],
  "304":[0.86,0.60],"305":[0.83,0.66],"306":[0.80,0.72],
  "307":[0.76,0.78],"308":[0.72,0.82],"309":[0.68,0.86],
  "310":[0.59,0.88],"311":[0.53,0.89],"312":[0.48,0.89],
  "313":[0.42,0.88],"314":[0.35,0.85],"315":[0.31,0.81],
  "316":[0.28,0.77],"317":[0.25,0.72],"318":[0.22,0.67],
  "319":[0.19,0.62],"320":[0.16,0.57],"321":[0.13,0.52],
  "322":[0.09,0.43],

  "401":[0.97,0.48],"402":[0.94,0.55],"403":[0.91,0.62],
  "404":[0.88,0.69],"405":[0.85,0.75],"406":[0.82,0.81],
  "407":[0.78,0.86],"408":[0.73,0.91],"409":[0.67,0.94],
  "410":[0.61,0.96],"411":[0.56,0.97],"412":[0.49,0.97],
  "413":[0.42,0.96],"414":[0.36,0.94],"415":[0.30,0.91],
  "416":[0.25,0.86],"417":[0.21,0.81],"418":[0.17,0.76],
  "419":[0.13,0.70],"420":[0.10,0.64],"421":[0.08,0.58],
  "422":[0.06,0.52],"423":[0.04,0.46],"424":[0.03,0.40]
};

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
