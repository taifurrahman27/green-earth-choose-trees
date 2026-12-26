console.log("Hi, I'm from JS");

const categoryContainerBtn = document.getElementById("category-container-btn");
const allTreesCardContainer = document.getElementById(
  "all-trees-cards-container",
);
const loadingSpinner = document.getElementById("loading-spinner");
const allCategoryBtn = document.getElementById("all-category-btn");
const treeDetailsModal = document.getElementById("tree-details-modal");
const modalImage = document.getElementById("modal-image");
const modalCategory = document.getElementById("modal-category");
const modalDescription = document.getElementById("modal-description");
const modalPrice = document.getElementById("modal-price");
const modalTitle = document.getElementById("modal-title");
const cartContainer = document.getElementById("cart-container");
const totalPrice = document.getElementById("total-price");
const emptyCartMessage = document.getElementById("empty-cart-message");
let cart = [];

function showLoading() {
  loadingSpinner.classList.remove("hidden");
  loadingSpinner.querySelector(".loading").classList.remove("hidden");
  loadingSpinner.classList.add("text-center");
  allTreesCardContainer.innerHTML = "";
}
function hideLoading() {
  loadingSpinner.classList.add("hidden");
}

async function loadCategories() {
  const res = await fetch(
    "https://openapi.programming-hero.com/api/categories",
  );
  const data = await res.json();

  data.categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.className = "btn btn-outline w-full";
    btn.textContent = category.category_name;
    btn.onclick = () => selectCategory(category.id, btn);
    categoryContainerBtn.appendChild(btn);
  });
}

async function selectCategory(categoryId, btn) {
  console.log(categoryId, btn);
  showLoading();

  const allButtons = document.querySelectorAll(
    "#category-container-btn button, #all-category-btn",
  );

  allButtons.forEach((btn) => {
    btn.classList.remove("btn-primary");
    btn.classList.add("btn-outline");
  });

  btn.classList.add("btn-primary");
  btn.classList.remove("btn-outline");

  const res = await fetch(
    `https://openapi.programming-hero.com/api/category/${categoryId}`,
  );
  const data = await res.json();
  console.log(data);
  displayTrees(data.plants);

  hideLoading();
}

allCategoryBtn.addEventListener("click", () => {
  const allButtons = document.querySelectorAll(
    "#category-container-btn button, #all-category-btn",
  );
  allButtons.forEach((btn) => {
    btn.classList.remove("btn-primary");
    btn.classList.add("btn-outline");
  });

  allCategoryBtn.classList.add("btn-primary");
  allCategoryBtn.classList.remove("btn-outline");

  loadTrees();
});

async function loadTrees() {
  showLoading();
  const res = await fetch("https://openapi.programming-hero.com/api/plants");
  const data = await res.json();
  hideLoading();
  displayTrees(data.plants);
}
function displayTrees(trees) {
  trees.forEach((tree) => {
    const card = document.createElement("div");
    card.className = `card bg-white shadow-sm border-b-2 ${tree.price > 500 ? "border-red-500" : "border-green-500"}`;
    card.innerHTML = `<figure>
        <img
          src="${tree.image}"
          alt="${tree.name}"
          title="${tree.name}"
          class="h-48 w-full object-cover cursor-pointer"
          onclick="openTreeModal(${tree.id})"
        />
      </figure>
      <div class="card-body">
        <h2 class="card-title cursor-pointer hover:text-[#4ade80]" onclick="openTreeModal(${tree.id})">${tree.name}</h2>
        <p class="line-clamp-2">
          ${tree.description}
        </p>
        <div class="badge badge-success badge-outline">${tree.category}</div>

        <div class="flex justify-between items-center">
          <h2 class="font-bold text-xl ${tree.price > 500 ? "text-red-500" : "text-[#4ade80]"}">$${tree.price}</h2>
          <button class="btn btn-primary" onclick="addToCart(${tree.id}, '${tree.name.replace(/'/g, "\\'")}', ${tree.price})">Cart</button>
        </div>
      </div>`;
    allTreesCardContainer.appendChild(card);
  });
}
async function openTreeModal(treeId) {
  const res = await fetch(
    `https://openapi.programming-hero.com/api/plant/${treeId}`,
  );
  const data = await res.json();
  const plantDetails = data.plants;
  modalTitle.textContent = plantDetails.name;
  modalImage.src = plantDetails.image;
  modalCategory.textContent = plantDetails.category;
  modalDescription.textContent = plantDetails.description;
  modalPrice.textContent = plantDetails.price;
  treeDetailsModal.showModal();
}
loadCategories();
loadTrees();

function addToCart(id, name, price) {
  console.log(id, name, price, "add to cart");
  const existingItem = cart.find((item) => item.id === id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id,
      name,
      price,
      quantity: 1,
    });
  }

  updateCart();
}
function updateCart() {
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    emptyCartMessage.classList.remove("hidden");
    totalPrice.textContent = `$${0}`;
    return;
  }

  emptyCartMessage.classList.add("hidden");

  let total = 0;
  cart.forEach((item) => {
    total += item.price * item.quantity;
    const cartItem = document.createElement("div");
    cartItem.className = "card card-body bg-slate-100 font-semibold";
    cartItem.innerHTML = `<div class="flex justify-between items-center">
                                <div>
                                    <h2>${item.name}</h2>
                                    <p> $${item.price} × ${item.quantity}</p>
                                </div>
                                <button class="btn btn-ghost" onclick="removeFromCart(${item.id})">X</button>
                            </div>
                            <p class="text-right font-semibold text-xl">$${item.price * item.quantity}</p>`;

    cartContainer.appendChild(cartItem);
  });

  totalPrice.innerText = `$${total}`;
}
function removeFromCart(treeId) {
  const updatedCartElements = cart.filter((item) => item.id != treeId);
  cart = updatedCartElements;
  updateCart();
}

// Replace the sample cart item in the HTML with the real (empty) cart
updateCart();

// Highlight "All Category" on first load
allCategoryBtn.classList.add("btn-primary");

// Let keyboard users press "All Category"
allCategoryBtn.setAttribute("role", "button");
allCategoryBtn.setAttribute("tabindex", "0");
allCategoryBtn.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    allCategoryBtn.click();
  }
});

// Donation form (front-end only, nothing is sent yet)
const donateForm = document.getElementById("donate-form");
donateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("donate-message").textContent =
    "Thank you! This is a demo form, so no payment was made.";
  donateForm.reset();
});
