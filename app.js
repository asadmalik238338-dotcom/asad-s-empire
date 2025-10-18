/* =====================================
   ASAD'S EMPIRE — APP.JS
   ===================================== */

// --- MENU TOGGLE ---
document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menuBtn");
  const menuList = document.getElementById("menuList");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      menuList.classList.toggle("hidden");
    });
  }
});

// --- FIREBASE IMPORTS ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import {
  getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

// --- INIT FIREBASE (CONFIG FILE) ---
import { firebaseConfig } from "../../firebase-config.js";
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- PUBLIC SITE CONTENT LOADING ---
async function loadPublicData() {
  const appList = document.getElementById("appList");
  const channelList = document.getElementById("channelList");
  if (!appList) return; // only run on index.html

  const appsSnap = await getDocs(collection(db, "apps"));
  const channelsSnap = await getDocs(collection(db, "channels"));

  appList.innerHTML = "";
  appsSnap.forEach((docSnap) => {
    const d = docSnap.data();
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${d.name}</h3>
      <p>${d.desc || ""}</p>
      ${d.link ? `<a href="${d.link}" target="_blank">Open App</a>` : ""}
      ${d.video ? `<a href="${d.video}" target="_blank" style="margin-left:6px;">YouTube Guide</a>` : ""}
    `;
    appList.appendChild(card);
  });

  channelList.innerHTML = "";
  channelsSnap.forEach((docSnap) => {
    const d = docSnap.data();
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${d.name}</h3>
      <a href="${d.link}" target="_blank">Join Channel</a>
    `;
    channelList.appendChild(card);
  });
}
loadPublicData();

// --- ADMIN PANEL LOGIC ---
if (document.getElementById("authArea")) {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const emailInput = document.getElementById("email");
  const passInput = document.getElementById("password");
  const authArea = document.getElementById("authArea");
  const panel = document.getElementById("panel");

  loginBtn.addEventListener("click", async () => {
    try {
      await signInWithEmailAndPassword(auth, emailInput.value, passInput.value);
      emailInput.value = passInput.value = "";
    } catch (e) {
      alert("Login failed: " + e.message);
    }
  });

  logoutBtn.addEventListener("click", () => signOut(auth));

  onAuthStateChanged(auth, (user) => {
    if (user) {
      authArea.style.display = "none";
      panel.style.display = "block";
      logoutBtn.style.display = "inline-block";
      loadAdminData();
    } else {
      authArea.style.display = "block";
      panel.style.display = "none";
      logoutBtn.style.display = "none";
    }
  });
}

// --- LOAD ADMIN DATA ---
async function loadAdminData() {
  // load apps
  const appsList = document.getElementById("appsList");
  const appsSnap = await getDocs(collection(db, "apps"));
  appsList.innerHTML = "";
  appsSnap.forEach((docSnap) => {
    const d = docSnap.data();
    appsList.innerHTML += `
      <div>
        <b>${d.name}</b><br>
        ${d.desc || ""}<br>
        <small><a href="${d.link}" target="_blank">App Link</a></small>
        ${d.video ? ` | <small><a href="${d.video}" target="_blank">Video</a></small>` : ""}
        <br><button onclick="editApp('${docSnap.id}','${d.name}','${d.desc || ""}','${d.link}','${d.video || ""}')">Edit</button>
        <button onclick="deleteApp('${docSnap.id}')">Delete</button>
      </div>
    `;
  });

  // load channels
  const chList = document.getElementById("channelsAdminList");
  const chSnap = await getDocs(collection(db, "channels"));
  chList.innerHTML = "";
  chSnap.forEach((docSnap) => {
    const d = docSnap.data();
    chList.innerHTML += `
      <div>
        <b>${d.name}</b><br>
        <a href="${d.link}" target="_blank">${d.link}</a><br>
        <button onclick="editChannel('${docSnap.id}','${d.name}','${d.link}')">Edit</button>
        <button onclick="deleteChannel('${docSnap.id}')">Delete</button>
      </div>
    `;
  });
}

// --- CRUD FUNCTIONS ---
window.editApp = (id, name, desc, link, video) => {
  document.getElementById("appName").value = name;
  document.getElementById("appDesc").value = desc;
  document.getElementById("appLink").value = link;
  document.getElementById("ytLink").value = video;
  document.getElementById("editingAppId").value = id;
  document.getElementById("cancelEditApp").style.display = "inline-block";
};

window.deleteApp = async (id) => {
  if (confirm("Delete this app?")) {
    await deleteDoc(doc(db, "apps", id));
    loadAdminData();
  }
};

document.getElementById("cancelEditApp")?.addEventListener("click", () => {
  document.getElementById("appForm").reset();
  document.getElementById("editingAppId").value = "";
  document.getElementById("cancelEditApp").style.display = "none";
});

document.getElementById("appForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("appName").value;
  const desc = document.getElementById("appDesc").value;
  const link = document.getElementById("appLink").value;
  const video = document.getElementById("ytLink").value;
  const editId = document.getElementById("editingAppId").value;
  if (editId) {
    await updateDoc(doc(db, "apps", editId), { name, desc, link, video });
  } else {
    await addDoc(collection(db, "apps"), { name, desc, link, video });
  }
  e.target.reset();
  document.getElementById("editingAppId").value = "";
  document.getElementById("cancelEditApp").style.display = "none";
  loadAdminData();
});

// --- CHANNELS CRUD ---
window.editChannel = (id, name, link) => {
  document.getElementById("channelName").value = name;
  document.getElementById("channelLink").value = link;
  document.getElementById("editingChannelId").value = id;
  document.getElementById("cancelEditChannel").style.display = "inline-block";
};

window.deleteChannel = async (id) => {
  if (confirm("Delete this channel?")) {
    await deleteDoc(doc(db, "channels", id));
    loadAdminData();
  }
};

document.getElementById("cancelEditChannel")?.addEventListener("click", () => {
  document.getElementById("channelForm").reset();
  document.getElementById("editingChannelId").value = "";
  document.getElementById("cancelEditChannel").style.display = "none";
});

document.getElementById("channelForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("channelName").value;
  const link = document.getElementById("channelLink").value;
  const editId = document.getElementById("editingChannelId").value;
  if (editId) {
    await updateDoc(doc(db, "channels", editId), { name, link });
  } else {
    await addDoc(collection(db, "channels"), { name, link });
  }
  e.target.reset();
  document.getElementById("editingChannelId").value = "";
  document.getElementById("cancelEditChannel").style.display = "none";
  loadAdminData();
});