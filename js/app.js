/* ========= Product Catalog ========= */
const PRODUCTS = [
  { id: 1, name: "Nike Air Jordan", price: 9999, category: "Shoes", rating: 4.6, image: "assets/images/sneakers.png" },
  { id: 2, name: "JBL Headphones", price: 2000, category: "Electronics", rating: 4.2, image: "assets/images/headphones.png" },
  { id: 3, name: "American Tourister Bag", price: 1499, category: "Accessories", rating: 4.4, image: "assets/images/backpack.png" },
  { id: 4, name: " Smartwatch", price: 3999, category: "Electronics", rating: 4.1, image: "assets/images/smartwatch.png" },
  { id: 5, name: "Comfy Hoodie", price: 1299, category: "Apparel", rating: 4.3, image: "assets/images/hoodie.png" },
  { id: 6, name: "SnapCam Mini", price: 8000, category: "Cameras", rating: 4.0, image: "assets/images/camera.png" },
  { id: 7, name: "Asus Laptop ", price: 50000, category: "Laptops", rating: 4.7, image: "assets/images/laptop.png" },
  { id: 8, name: "Hydro Bottle", price: 499, category: "Lifestyle", rating: 4.5, image: "assets/images/bottle.png" },
];

/* ========= State ========= */
const $ = (sel, parent=document) => parent.querySelector(sel);
const $$ = (sel, parent=document) => Array.from(parent.querySelectorAll(sel));

const grid = $("#productsGrid");
const searchInput = $("#searchInput");
const categorySelect = $("#categorySelect");
const sortSelect = $("#sortSelect");

const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const cartItemsEl = $("#cartItems");
const cartSubtotalEl = $("#cartSubtotal");
const cartCountEl = $("#cartCount");

let CART = loadCart();
updateCartCount();

/* ========= Init ========= */
window.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  renderProducts(PRODUCTS);
  attachEvents();
});

function attachEvents(){
  searchInput.addEventListener("input", applyFilters);
  categorySelect.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  $("#cartButton").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
  $("#checkoutBtn").addEventListener("click", () => {
    alert("This is a demo checkout. You can extend this to a real flow later.");
  });
  $("#clearCartBtn").addEventListener("click", () => {
    if(confirm("Clear all items from cart?")){
      CART = [];
      saveCart();
      renderCart();
      updateCartCount();
    }
  });
}

function applyFilters(){
  const query = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;
  const sort = sortSelect.value;

  let filtered = PRODUCTS.filter(p => {
    const matchesText = p.name.toLowerCase().includes(query);
    const matchesCat = (cat === "All") || (p.category === cat);
    return matchesText && matchesCat;
  });

  switch (sort){
    case "price-asc": filtered.sort((a,b)=>a.price-b.price); break;
    case "price-desc": filtered.sort((a,b)=>b.price-a.price); break;
    case "rating-desc": filtered.sort((a,b)=>b.rating-a.rating); break;
    default: /* featured - leave as is */ break;
  }

  renderProducts(filtered);
}

/* ========= Render Products ========= */
function renderProducts(list){
  grid.innerHTML = "";
  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}" loading="lazy"/>
      <div class="content">
        <h3 class="title">${p.name}</h3>
        <div class="row">
          <span class="price">₹${p.price.toLocaleString("en-IN")}</span>
          <span class="rating" aria-label="Rating ${p.rating} out of 5">⭐ ${p.rating}</span>
        </div>
        <div class="row">
          <span class="muted">${p.category}</span>
          <button class="add-btn" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  // wire up add buttons
  $$(".add-btn", grid).forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      addToCart(id);
    });
  });
}

/* ========= Cart ========= */
function openCart(){
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  renderCart();
}

function closeCart(){
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
}

function addToCart(id){
  const product = PRODUCTS.find(p=>p.id===id);
  if(!product) return;
  const existing = CART.find(item=>item.id===id);
  if(existing){
    existing.qty += 1;
  }else{
    CART.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
  }
  saveCart();
  updateCartCount();
  openCart();
}

function removeFromCart(id){
  CART = CART.filter(it=>it.id !== id);
  saveCart();
  renderCart();
  updateCartCount();
}

function changeQty(id, delta){
  const item = CART.find(it=>it.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
  updateCartCount();
}

function renderCart(){
  cartItemsEl.innerHTML = "";
  if(CART.length === 0){
    cartItemsEl.innerHTML = `<p class="muted">Your cart is empty.</p>`;
    cartSubtotalEl.textContent = "0";
    return;
  }
  let subtotal = 0;
  CART.forEach(it=>{
    const line = it.qty * it.price;
    subtotal += line;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${it.image}" alt="${it.name}" />
      <div>
        <strong>${it.name}</strong>
        <div class="muted">₹${it.price.toLocaleString("en-IN")} × ${it.qty}</div>
        <div class="qty" role="group" aria-label="Quantity controls">
          <button aria-label="Decrease quantity">−</button>
          <span>${it.qty}</span>
          <button aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; align-items:end; gap:8px;">
        <strong>₹${line.toLocaleString("en-IN")}</strong>
        <button class="remove" aria-label="Remove item">Remove</button>
      </div>
    `;
    const [decBtn, , incBtn] = $$(".qty button", row);
    decBtn.addEventListener("click", ()=> changeQty(it.id, -1));
    incBtn.addEventListener("click", ()=> changeQty(it.id, +1));
    $(".remove", row).addEventListener("click", ()=> removeFromCart(it.id));
    cartItemsEl.appendChild(row);
  });
  cartSubtotalEl.textContent = subtotal.toLocaleString("en-IN");
}

function updateCartCount(){
  const count = CART.reduce((acc,it)=>acc+it.qty, 0);
  cartCountEl.textContent = count;
}

function saveCart(){ localStorage.setItem("SHOP_EASY_CART", JSON.stringify(CART)); }
function loadCart(){ try{ return JSON.parse(localStorage.getItem("SHOP_EASY_CART")) || []; } catch(e){ return []; } }
/* ========= Contact Form ========= */
const contactForm = document.getElementById("contactForm");
if(contactForm){
  contactForm.addEventListener("submit", e => {
    e.preventDefault();
    alert("Thank you for contacting ShopEasy! We will get back to you soon.");
    contactForm.reset();
  });
}
