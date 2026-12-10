const btn = document.querySelector("#likeBtn");
const label = document.querySelector("#count");
let count = 0;
// ② クリックされたときの処理を予約する
btn.addEventListener("click", () => {
  count = count + 1; // ③ 値を更新
  label.textContent = count; // ④ DOMを書きかえ
});