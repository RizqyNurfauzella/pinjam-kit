const members = Array.from(document.querySelectorAll(".people li"));
const dialog = document.querySelector("dialog");
let current = 0;
function showMember(index) {
  current = (index + members.length) % members.length;
  const member = members[current];
  dialog.style.setProperty(
    "--tone",
    getComputedStyle(member).getPropertyValue("--tone"),
  );
  dialog.querySelector(".monogram").textContent =
    member.querySelector("span").textContent;
  dialog.querySelector("h2").textContent =
    member.querySelector("h2").textContent;
  dialog.querySelector("small").textContent =
    member.querySelector("small")?.textContent || "";
  dialog.querySelector(".controls span").textContent =
    current + 1 + " / " + members.length;
}
members.forEach((member, i) => {
  const button = member.querySelector("button");
  button.setAttribute(
    "aria-label",
    "Lihat profil " + member.querySelector("h2").textContent,
  );
  button.onclick = () => {
    showMember(i);
    dialog.showModal();
  };
});
dialog.querySelector(".dismiss").onclick = () => dialog.close();
dialog.querySelector(".controls button:first-child").onclick = () =>
  showMember(current - 1);
dialog.querySelector(".controls button:last-child").onclick = () =>
  showMember(current + 1);
dialog.onkeydown = (event) => {
  if (event.key === "ArrowLeft") showMember(current - 1);
  if (event.key === "ArrowRight") showMember(current + 1);
};
