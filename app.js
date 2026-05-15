// Identificación del dispositivo (Nuestro "Login" anónimo)
let deviceId = localStorage.getItem('twittermanu_device_id');
if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem('twittermanu_device_id', deviceId);
}

// Router Simple (SPA)
const viewContainer = document.getElementById('view-container');

function navigate() {
    const hash = window.location.hash;
    document.querySelectorAll('#nav-links a').forEach(link => link.classList.remove('active'));

    if (hash === '#new') {
        renderNewPost();
        document.getElementById('link-new').classList.add('active');
    } else {
        renderFeed();
        document.getElementById('link-feed').classList.add('active');
    }
}

// --- ETAPA 3: CREACIÓN DE POSTS ---
async function publishPost() {
    const content = document.getElementById('post-content').value.trim();
    const btn = document.getElementById('btn-publish');
    if (!content) return alert('¡Escribe algo primero!');

    btn.disabled = true;
    btn.innerText = 'Publicando...';

    const { error } = await db.from('posts').insert([{ content, author_id: deviceId }]);

    if (error) {
        alert('Error: ' + error.message);
        btn.disabled = false;
        btn.innerText = 'Publicar';
    } else {
        window.location.hash = ''; 
    }
}

// --- ETAPA 4: FEED Y LIKES ---
async function fetchPosts() {
    const { data: posts, error } = await db
        .from('posts')
        .select('*, likes(device_id)')
        .order('created_at', { ascending: false });

    if (error) return console.error('Error fetching posts:', error);

    const postsList = document.getElementById('posts-list');
    postsList.innerHTML = '';

    posts.forEach(post => {
        const isAuthor = post.author_id === deviceId;
        const hasLiked = post.likes.some(l => l.device_id === deviceId);
        const likeCount = post.likes.length;

        const postEl = document.createElement('div');
        postEl.className = 'post-card animate-in';
        postEl.innerHTML = `
            <div class="post-content">${post.content}</div>
            <div class="post-footer">
                <button class="btn-icon ${hasLiked ? 'liked' : ''}" onclick="toggleLike('${post.id}', ${hasLiked})">
                    ${hasLiked ? '❤️' : '🤍'} <span>${likeCount}</span>
                </button>
                <div style="display: flex; gap: 1rem; align-items: center;">
                    <span style="opacity: 0.5;">${new Date(post.created_at).toLocaleDateString()}</span>
                    ${isAuthor ? `<button class="btn-icon btn-delete" onclick="deletePost('${post.id}')">🗑️</button>` : ''}
                </div>
            </div>
        `;
        postsList.appendChild(postEl);
    });
}

async function toggleLike(postId, hasLiked) {
    if (hasLiked) {
        await db.from('likes').delete().match({ post_id: postId, device_id: deviceId });
    } else {
        await db.from('likes').insert([{ post_id: postId, device_id: deviceId }]);
    }
    fetchPosts(); // Recargar para actualizar UI
}

async function deletePost(postId) {
    if (!confirm('¿Seguro que quieres borrar este post?')) return;
    await db.from('posts').delete().match({ id: postId });
    fetchPosts();
}

function renderFeed() {
    viewContainer.innerHTML = `
        <div class="view-content animate-in">
            <h2 style="padding: 1rem; color: var(--text-secondary)">Explorar</h2>
            <div id="posts-list">
                <div class="loader"></div>
            </div>
        </div>
    `;
    fetchPosts();
}

function renderNewPost() {
    viewContainer.innerHTML = `
        <div class="view-content">
            <h2 style="padding: 1rem; color: var(--text-secondary)">¿Qué está pasando?</h2>
            <div class="composer-card">
                <textarea id="post-content" placeholder="Escribe algo increíble..." maxlength="280"></textarea>
                <button id="btn-publish">Publicar</button>
            </div>
        </div>
    `;
    document.getElementById('btn-publish').onclick = publishPost;
}

// Inicialización
window.onhashchange = navigate;
window.onload = navigate;


