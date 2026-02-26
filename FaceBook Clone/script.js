// ==================== State ====================
let posts = [];
const CURRENT_USER = {
  name: 'You',
  avatar: '<i class="fas fa-user-circle avatar"></i>'
};

// DOM elements
const postContent = document.getElementById('postContent');
const postBtn = document.getElementById('postBtn');
const feed = document.getElementById('feed');

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  renderFeed();
});

// ==================== Local Storage ====================
function saveToStorage() {
  localStorage.setItem('facebookPosts', JSON.stringify(posts));
}

function loadFromStorage() {
  const stored = localStorage.getItem('facebookPosts');
  if (stored) {
    try {
      posts = JSON.parse(stored);
      // Convert date strings back to Date objects
      posts.forEach(post => {
        post.timestamp = new Date(post.timestamp);
        post.comments.forEach(c => c.timestamp = new Date(c.timestamp));
      });
    } catch (e) {
      posts = [];
    }
  } else {
    // Sample posts for demo
    posts = [
      {
        id: '1',
        author: 'Anathi Letsela',
        authorAvatar: '<i class="fas fa-user-circle avatar"></i>',
        content: 'Just finished building this Mini Facebook Clone! 🚀',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        likes: 5,
        likedByUser: false,
        comments: [
          {
            author: 'Themba Khumalo',
            authorAvatar: '<i class="fas fa-user-circle avatar"></i>',
            text: 'Looks awesome!',
            timestamp: new Date(Date.now() - 1000 * 60 * 15)
          }
        ]
      },
      {
        id: '2',
        author: 'You',
        authorAvatar: '<i class="fas fa-user-circle avatar"></i>',
        content: 'Learning modern web development is so rewarding! 💻',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        likes: 12,
        likedByUser: true,
        comments: []
      }
    ];
    saveToStorage();
  }
}

// ==================== Helper Functions ====================
function formatTimeAgo(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return date.toLocaleDateString();
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"]/g, function(match) {
    if (match === '&') return '&amp;';
    if (match === '<') return '&lt;';
    if (match === '>') return '&gt;';
    if (match === '"') return '&quot;';
    return match;
  });
}

// ==================== Render Feed ====================
function renderFeed() {
  if (posts.length === 0) {
    feed.innerHTML = `
      <div class="empty-feed card">
        <i class="far fa-newspaper"></i>
        <h3>No posts yet</h3>
        <p>Be the first to share something!</p>
      </div>
    `;
    return;
  }

  feed.innerHTML = '';
  posts.forEach((post, index) => {
    const postCard = document.createElement('div');
    postCard.className = 'post card';

    // Determine if current user is the author
    const isCurrentUser = post.author === 'You';

    // Header
    const header = document.createElement('div');
    header.className = 'post-header';
    header.innerHTML = `
      <div class="post-author-info">
        ${post.authorAvatar}
        <div class="post-details">
          <span class="post-author-name">${escapeHTML(post.author)}</span>
          <span class="post-time">${formatTimeAgo(post.timestamp)}</span>
        </div>
      </div>
      ${isCurrentUser ? '<button class="delete-btn" aria-label="Delete post"><i class="fas fa-trash"></i></button>' : ''}
    `;

    // Content
    const contentDiv = document.createElement('div');
    contentDiv.className = 'post-content';
    contentDiv.innerText = post.content;

    // Actions
    const actions = document.createElement('div');
    actions.className = 'post-actions';

    const likeBtn = document.createElement('button');
    likeBtn.className = `action-btn like-btn ${post.likedByUser ? 'liked' : ''}`;
    likeBtn.innerHTML = `<i class="${post.likedByUser ? 'fas' : 'far'} fa-heart"></i> Like <span class="likes-count">${post.likes}</span>`;

    const commentBtn = document.createElement('button');
    commentBtn.className = 'action-btn comment-btn';
    commentBtn.innerHTML = '<i class="far fa-comment"></i> Comment';

    const shareBtn = document.createElement('button');
    shareBtn.className = 'action-btn share-btn';
    shareBtn.innerHTML = '<i class="far fa-share-square"></i> Share';

    actions.appendChild(likeBtn);
    actions.appendChild(commentBtn);
    actions.appendChild(shareBtn);

    // Comments Section
    const commentsSection = document.createElement('div');
    commentsSection.className = 'comments-section';

    // Existing comments
    post.comments.forEach(comment => {
      const commentDiv = document.createElement('div');
      commentDiv.className = 'comment';
      commentDiv.innerHTML = `
        ${comment.authorAvatar}
        <div class="comment-content">
          <div class="comment-author">${escapeHTML(comment.author)}</div>
          <div class="comment-text">${escapeHTML(comment.text)}</div>
          <div class="comment-time">${formatTimeAgo(comment.timestamp)}</div>
        </div>
      `;
      commentsSection.appendChild(commentDiv);
    });

    // Add comment input (always visible)
    const addCommentDiv = document.createElement('div');
    addCommentDiv.className = 'add-comment';
    addCommentDiv.innerHTML = `
      <i class="fas fa-user-circle avatar"></i>
      <input type="text" placeholder="Write a comment..." class="comment-input">
      <button class="comment-post-btn">Post</button>
    `;

    commentsSection.appendChild(addCommentDiv);

    // Assemble post
    postCard.appendChild(header);
    postCard.appendChild(contentDiv);
    postCard.appendChild(actions);
    postCard.appendChild(commentsSection);

    // ==================== Event Listeners ====================
    // Like button
    likeBtn.addEventListener('click', () => toggleLike(index));

    // Delete button (if present)
    if (isCurrentUser) {
      const deleteBtn = header.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => deletePost(index));
    }

    // Comment Post button
    const commentPostBtn = addCommentDiv.querySelector('.comment-post-btn');
    const commentInput = addCommentDiv.querySelector('.comment-input');

    commentPostBtn.addEventListener('click', () => {
      const text = commentInput.value.trim();
      if (text) {
        addComment(index, text);
        commentInput.value = '';
      }
    });

    // Allow Enter to post comment (but not shift+enter)
    commentInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const text = commentInput.value.trim();
        if (text) {
          addComment(index, text);
          commentInput.value = '';
        }
      }
    });

    // Share button (placeholder)
    shareBtn.addEventListener('click', () => {
      alert('Share feature coming soon!');
    });

    feed.appendChild(postCard);
  });
}

// ==================== Interactions ====================
function toggleLike(index) {
  posts[index].likedByUser = !posts[index].likedByUser;
  posts[index].likes += posts[index].likedByUser ? 1 : -1;
  saveToStorage();
  renderFeed();
}

function addComment(index, text) {
  const newComment = {
    author: 'You',
    authorAvatar: '<i class="fas fa-user-circle avatar"></i>',
    text: text,
    timestamp: new Date()
  };
  posts[index].comments.push(newComment);
  saveToStorage();
  renderFeed();
}

function deletePost(index) {
  if (confirm('Are you sure you want to delete this post?')) {
    posts.splice(index, 1);
    saveToStorage();
    renderFeed();
  }
}

// ==================== Create New Post ====================
postBtn.addEventListener('click', () => {
  const content = postContent.value.trim();
  if (!content) {
    alert("Post can't be empty!");
    return;
  }

  const newPost = {
    id: Date.now().toString(),
    author: 'You',
    authorAvatar: '<i class="fas fa-user-circle avatar"></i>',
    content: content,
    timestamp: new Date(),
    likes: 0,
    likedByUser: false,
    comments: []
  };

  posts.unshift(newPost); // newest first
  saveToStorage();
  postContent.value = '';
  renderFeed();
});

// Optional: Allow Ctrl+Enter to post
postContent.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    postBtn.click();
  }
});