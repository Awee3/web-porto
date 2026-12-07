const track = document.getElementById("project-track");
const controls = document.querySelector(".carousel-controls");

new ResizeObserver(() => {
  controls.hidden = track.scrollWidth <= track.clientWidth;
}).observe(track);

for (const button of controls.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    const [first, second] = track.children;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    track.scrollBy({ left: step * Number(button.dataset.step) });
  });
}
