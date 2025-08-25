// ===== Storage Helpers =====
function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
function setCurrentUser(email) {
  localStorage.setItem("currentUser", email);
}
function getCurrentUser() {
  return localStorage.getItem("currentUser");
}
function clearSession() {
  localStorage.removeItem("currentUser");
}
function getSessionEmail() {
  return getCurrentUser();
}

// ===== Route Protection =====
function requireAuth() {
  const openPages = ["sign in.html", "sign-up.html"];
  const currentPage = window.location.pathname.split("/").pop();
  if (!openPages.includes(currentPage)) {
    const userEmail = getCurrentUser();
    const users = getUsers();
    const user = users.find(u => u.email === userEmail);
    if (!user) {
      clearSession();
      window.location.href = "sign in.html";
    }
  }
}
requireAuth();

// ===== Sign Up =====
const signupBtn = document.getElementById("signupBtn");
if (signupBtn) {
  signupBtn.onclick = () => {
    const name = document.getElementById("su-name").value.trim();
    const email = document.getElementById("su-email").value.trim();
    const pass = document.getElementById("su-pass").value;
    if (!name || !email || !pass) return alert("Fill in all fields");
    let users = getUsers();
    if (users.find(u => u.email === email)) return alert("Email already exists");
    users.push({ name, email, pass, avatar: "default-avatar.png", posts: [] });
    saveUsers(users);
    alert("Account created! Please sign in.");
    location.href = "sign in.html";
  };
}

// ===== Sign In =====
const signinBtn = document.getElementById("signinBtn");
if (signinBtn) {
  signinBtn.onclick = () => {
    const email = document.getElementById("si-email").value.trim();
    const pass = document.getElementById("si-pass").value;
    let users = getUsers();
    let user = users.find(u => u.email === email && u.pass === pass);
    if (!user) return alert("Invalid credentials");
    setCurrentUser(email);
    location.href = "dashboard.html";
  };
}

// ===== Blog Page =====
if (document.getElementById("headerUser")) {
  const userEmail = getSessionEmail();
  const users = getUsers();
  const user = users.find(u => u.email === userEmail);
  if (!user) location.href = "sign in.html";

  const headerUserEl = document.getElementById("headerUser");
  const avatarEl = document.getElementById("headerAvatar").querySelector("img");

  function refreshHeader() {
    const updatedUser = getUsers().find(u => u.email === userEmail);
    if (updatedUser) {
      headerUserEl.textContent = updatedUser.name;
      avatarEl.src = updatedUser.avatar;
    }
  }

  refreshHeader();
  window.addEventListener("focus", refreshHeader);

  document.getElementById("logoutBtn").onclick = () => {
    clearSession();
    location.href = "sign in.html";
  };

  const postBtn = document.getElementById("postBtn");
  const clearComposer = document.getElementById("clearComposer");
  const postTitle = document.getElementById("post-title");
  const postBody = document.getElementById("post-body");
  const postImage = document.getElementById("post-image");
  const imagePreview = document.getElementById("imagePreview");
  const postsContainer = document.getElementById("posts");
  const noPosts = document.getElementById("noPosts");

  function renderPosts() {
    postsContainer.innerHTML = "";
    if (user.posts.length === 0) {
      noPosts.style.display = "block";
      return;
    }
    noPosts.style.display = "none";

    user.posts.forEach((p, idx) => {
      const div = document.createElement("div");
      div.className = "post";
      div.innerHTML = `
        <h3>${p.title || "(No title)"}</h3>
        <p>${p.body}</p>
        ${p.image ? `< img src="${p.image}" class="post-img" />` : ""}
        <div style="margin-top:10px; display:flex; gap:10px; align-items:center;">
          <button class="btn" onclick="deletePost(${idx})">Delete</button>
          <button class="btn likeBtn" data-index="${idx}">${p.liked ? "Unlike ❤" : "Like 🤍"}</button>
          <span class="likeCount">${p.likes || 0} Likes</span>
        </div>
      `;
      postsContainer.appendChild(div);
    });

    document.querySelectorAll(".likeBtn").forEach(btn => {
      btn.onclick = () => {
        const idx = btn.dataset.index;
        user.posts[idx].liked = !user.posts[idx].liked;
        user.posts[idx].likes = user.posts[idx].likes || 0;
        user.posts[idx].likes += user.posts[idx].liked ? 1 : -1;
        saveUsers(users);
        renderPosts();
      };
    });
  }

  window.deletePost = function (idx) {
    user.posts.splice(idx, 1);
    saveUsers(users);
    renderPosts();
  };

  renderPosts();

  postBtn.onclick = () => {
    const title = postTitle.value.trim();
    const body = postBody.value.trim();
    if (!body) return alert("Post cannot be empty");
    const newPost = { title, body, image: imagePreview.dataset.img || "", likes: 0, liked: false };
    user.posts.unshift(newPost);
    saveUsers(users);
    postTitle.value = "";
    postBody.value = "";
    postImage.value = "";
    imagePreview.innerHTML = "";
    imagePreview.classList.add("hidden");
    delete imagePreview.dataset.img;
    renderPosts();
  };

  clearComposer.onclick = () => {
    postTitle.value = "";
    postBody.value = "";
    postImage.value = "";
    imagePreview.innerHTML = "";
    imagePreview.classList.add("hidden");
    delete imagePreview.dataset.img;
  };

  postImage.onchange = () => {
    const file = postImage.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      imagePreview.innerHTML = `<img src="${e.target.result}" class="preview-img"/>`;
      imagePreview.dataset.img = e.target.result;
      imagePreview.classList.add("hidden");
    };
    reader.readAsDataURL(file);
  };

  // Redirect avatar click to profile edit page
  avatarEl.onclick = () => {
    location.href = "profile.html";
  };
}

// ===== Profile Edit Page =====
const saveProfileBtn = document.getElementById("saveProfile");
if (saveProfileBtn) {
  const uploadAvatar = document.getElementById("uploadAvatar");
  const currentAvatar = document.getElementById("currentAvatar");
  const nameInput = document.getElementById("profileName");

  const userEmail = getSessionEmail();
  const users = getUsers();
  const user = users.find(u => u.email === userEmail);
  if (!user) {
    clearSession();
    location.href = "sign in.html";
  } else {
    currentAvatar.src = user.avatar;
    nameInput.value = user.name;

    saveProfileBtn.onclick = () => {
      const file = uploadAvatar.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => {
          user.avatar = e.target.result;
          user.name = nameInput.value.trim() || user.name;
          saveUsers(users);
          alert("Profile updated!");
          location.href = "dashboard.html";
        };
        reader.readAsDataURL(file);
      } else {
        user.name = nameInput.value.trim() || user.name;
        saveUsers(users);
        alert("Profile updated!");
        location.href = "dashboard.html";
      }
    };
  }
}