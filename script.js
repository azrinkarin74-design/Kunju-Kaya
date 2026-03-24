// Firebase SDK ইম্পোর্ট (CDN link ব্যবহার করে)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// তোমার স্ক্রিনশট থেকে পাওয়া ডাটা এখানে বসাও
const firebaseConfig = {
    apiKey: "AIzaSyBQB0O1XF0nAZf9rUxH20WLFGlGja9ZWBQ",
    authDomain: "kunju-kaya.firebaseapp.com",
    databaseURL: "https://kunju-kaya-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "kunju-kaya",
    storageBucket: "kunju-kaya.firebasestorage.app",
    messagingSenderId: "566748868135",
    appId: "1:566748868135:web:5c432a118796c2f65d6802",
    measurementId: "G-0XS3QFPK52"
};

// Firebase ইনিশিয়ালাইজ করা
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// ১. Firestore থেকে প্রোডাক্ট লোড করা
async function loadProducts() {
    const productGrid = document.getElementById("product-list");
    if(!productGrid) return;

    try {
        const querySnapshot = await getDocs(collection(db, "products"));
        productGrid.innerHTML = ""; 

        querySnapshot.forEach((doc) => {
            const item = doc.data();
            productGrid.innerHTML += `
                <div class="product-card">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="product-info">
                        <h3>${item.name}</h3>
                        <p class="price">${item.price} BDT</p>
                        <button class="add-btn" onclick="addToCart('${doc.id}', '${item.name}', ${item.price})">Add to Cart</button>
                    </div>
                </div>
            `;
        });
    } catch (e) {
        console.error("Error loading products: ", e);
    }
}

// ২. লগইন সিস্টেম
const loginBtn = document.getElementById("login-btn");
if(loginBtn) {
    loginBtn.onclick = () => {
        signInWithPopup(auth, provider).catch(err => console.log(err));
    };
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        loginBtn.innerText = "Logout (" + user.displayName.split(' ')[0] + ")";
        loginBtn.onclick = () => signOut(auth);
    } else {
        loginBtn.innerText = "Login";
    }
});

// ৩. সিম্পল কার্ট সিস্টেম (Local Storage)
let cart = JSON.parse(localStorage.getItem("kunjoCart")) || [];

window.addToCart = function(id, name, price) {
    const item = { id, name, price, qty: 1 };
    const exist = cart.find(x => x.id === id);
    if(exist) {
        exist.qty++;
    } else {
        cart.push(item);
    }
    localStorage.setItem("kunjoCart", JSON.stringify(cart));
    updateCartUI();
    alert(name + " added to cart!");
};

function updateCartUI() {
    const count = cart.reduce((acc, curr) => acc + curr.qty, 0);
    const cartCountEl = document.getElementById("cart-count");
    if(cartCountEl) cartCountEl.innerText = count;
}

// পেজ লোড হলে রান করবে
loadProducts();
updateCartUI();