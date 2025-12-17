// Styr hamburgermenyn
function toggleHamburger() {
  let nav = document.getElementById("navigation");
  let btn = document.getElementById("hamburgermenu");

  let isOpen = nav.classList.toggle("is-open");
  btn.setAttribute("aria-expanded", isOpen);
}