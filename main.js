//HTTP request get,get/id,post,put/id, delete/id

// ==================== POSTS CRUD ====================

async function LoadData() {
  try {
    let res = await fetch("http://localhost:3000/posts");
    let posts = await res.json();
    let body = document.getElementById("table-body");
    body.innerHTML = "";

    if (posts.length === 0) {
      body.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Chưa có dữ liệu</td></tr>`;
      return;
    }

    for (const post of posts) {
      // Kiểm tra isDeleted để hiển thị gạch ngang
      let rowClass = post.isDeleted ? "deleted-row" : "";
      let deleteBtn = post.isDeleted
        ? `<button class='btn btn-info btn-sm' onclick='Restore(${post.id})'><i class='bi bi-arrow-counterclockwise'></i> Restore</button>`
        : `<button class='btn btn-danger btn-sm' onclick='Delete(${post.id})'><i class='bi bi-trash'></i> Xóa</button>`;

      body.innerHTML += `<tr class="${rowClass}">
                <td>${post.id}</td>
                <td>${post.title}</td>
                <td>${post.views}</td>
                <td class="action-buttons">
                  ${deleteBtn}
                  <button class='btn btn-warning btn-sm' onclick='EditPost(${post.id})'><i class='bi bi-pencil'></i> Sửa</button>
                </td>
            </tr>`;
    }
    return false;
  } catch (error) {
    console.log(error);
    document.getElementById("table-body").innerHTML =
      `<tr><td colspan="4" class="text-center text-danger">Lỗi kết nối server</td></tr>`;
  }
}

// Lấy maxId để tự tăng ID
async function getMaxPostId() {
  let res = await fetch("http://localhost:3000/posts");
  let posts = await res.json();
  if (posts.length === 0) return 0;
  let maxId = Math.max(...posts.map((p) => parseInt(p.id) || 0));
  return maxId;
}

async function Save() {
  let id = document.getElementById("id_txt").value;
  let title = document.getElementById("title_txt").value;
  let views = document.getElementById("view_txt").value;

  if (id === "") {
    // Tạo mới - ID tự tăng
    let maxId = await getMaxPostId();
    let newId = (maxId + 1).toString();

    let res = await fetch("http://localhost:300 0/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: newId,
        title: title,
        views: views,
        isDeleted: false,
      }),
    });
    if (res.ok) {
      console.log("Thêm dữ liệu thành công");
      clearPostForm();
    }
  } else {
    // Cập nhật - có ID
    let getItem = await fetch("http://localhost:3000/posts/" + id);
    if (getItem.ok) {
      let existingPost = await getItem.json();
      let res = await fetch("http://localhost:3000/posts/" + id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          views: views,
          isDeleted: existingPost.isDeleted || false,
        }),
      });
      if (res.ok) {
        console.log("Sửa dữ liệu thành công");
        clearPostForm();
      }
    }
  }
  LoadData();
}

// Xoá mềm - thêm isDeleted: true
async function Delete(id) {
  let getItem = await fetch("http://localhost:3000/posts/" + id);
  if (getItem.ok) {
    let post = await getItem.json();
    let res = await fetch("http://localhost:3000/posts/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: post.title,
        views: post.views,
        isDeleted: true,
      }),
    });
    if (res.ok) {
      console.log("Xoá mềm thành công");
    }
  }
  LoadData();
}

// Khôi phục post đã xoá mềm
async function Restore(id) {
  let getItem = await fetch("http://localhost:3000/posts/" + id);
  if (getItem.ok) {
    let post = await getItem.json();
    let res = await fetch("http://localhost:3000/posts/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: post.title,
        views: post.views,
        isDeleted: false,
      }),
    });
    if (res.ok) {
      console.log("Khôi phục thành công");
    }
  }
  LoadData();
}

// Edit post - load dữ liệu vào form
async function EditPost(id) {
  let res = await fetch("http://localhost:3000/posts/" + id);
  if (res.ok) {
    let post = await res.json();
    document.getElementById("id_txt").value = post.id;
    document.getElementById("title_txt").value = post.title;
    document.getElementById("view_txt").value = post.views;
  }
}

function clearPostForm() {
  document.getElementById("id_txt").value = "";
  document.getElementById("title_txt").value = "";
  document.getElementById("view_txt").value = "";
}

// ==================== COMMENTS CRUD ====================

async function LoadComments() {
  try {
    let res = await fetch("http://localhost:3000/comments");
    let comments = await res.json();
    let body = document.getElementById("comment-table-body");
    body.innerHTML = "";

    if (comments.length === 0) {
      body.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Chưa có dữ liệu</td></tr>`;
      return;
    }

    for (const comment of comments) {
      let rowClass = comment.isDeleted ? "deleted-row" : "";
      let deleteBtn = comment.isDeleted
        ? `<button class='btn btn-info btn-sm' onclick='RestoreComment(${comment.id})'><i class='bi bi-arrow-counterclockwise'></i> Restore</button>`
        : `<button class='btn btn-danger btn-sm' onclick='DeleteComment(${comment.id})'><i class='bi bi-trash'></i> Xóa</button>`;

      body.innerHTML += `<tr class="${rowClass}">
                <td>${comment.id}</td>
                <td>${comment.text}</td>
                <td>${comment.postId}</td>
                <td class="action-buttons">
                  ${deleteBtn}
                  <button class='btn btn-warning btn-sm' onclick='EditComment(${comment.id})'><i class='bi bi-pencil'></i> Sửa</button>
                </td>
            </tr>`;
    }
    return false;
  } catch (error) {
    console.log(error);
    document.getElementById("comment-table-body").innerHTML =
      `<tr><td colspan="4" class="text-center text-danger">Lỗi kết nối server</td></tr>`;
  }
}

// Lấy maxId cho comments
async function getMaxCommentId() {
  let res = await fetch("http://localhost:3000/comments");
  let comments = await res.json();
  if (comments.length === 0) return 0;
  let maxId = Math.max(...comments.map((c) => parseInt(c.id) || 0));
  return maxId;
}

async function SaveComment() {
  let id = document.getElementById("comment_id_txt").value;
  let text = document.getElementById("comment_text_txt").value;
  let postId = document.getElementById("comment_postId_txt").value;

  if (id === "") {
    // Tạo mới comment - ID tự tăng
    let maxId = await getMaxCommentId();
    let newId = (maxId + 1).toString();

    let res = await fetch("http://localhost:3000/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: newId,
        text: text,
        postId: postId,
        isDeleted: false,
      }),
    });
    if (res.ok) {
      console.log("Thêm comment thành công");
      clearCommentForm();
    }
  } else {
    // Cập nhật comment
    let getItem = await fetch("http://localhost:3000/comments/" + id);
    if (getItem.ok) {
      let existingComment = await getItem.json();
      let res = await fetch("http://localhost:3000/comments/" + id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: text,
          postId: postId,
          isDeleted: existingComment.isDeleted || false,
        }),
      });
      if (res.ok) {
        console.log("Sửa comment thành công");
        clearCommentForm();
      }
    }
  }
  LoadComments();
}

// Xoá mềm comment
async function DeleteComment(id) {
  let getItem = await fetch("http://localhost:3000/comments/" + id);
  if (getItem.ok) {
    let comment = await getItem.json();
    let res = await fetch("http://localhost:3000/comments/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: comment.text,
        postId: comment.postId,
        isDeleted: true,
      }),
    });
    if (res.ok) {
      console.log("Xoá mềm comment thành công");
    }
  }
  LoadComments();
}

// Khôi phục comment đã xoá mềm
async function RestoreComment(id) {
  let getItem = await fetch("http://localhost:3000/comments/" + id);
  if (getItem.ok) {
    let comment = await getItem.json();
    let res = await fetch("http://localhost:3000/comments/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: comment.text,
        postId: comment.postId,
        isDeleted: false,
      }),
    });
    if (res.ok) {
      console.log("Khôi phục comment thành công");
    }
  }
  LoadComments();
}

// Edit comment - load dữ liệu vào form
async function EditComment(id) {
  let res = await fetch("http://localhost:3000/comments/" + id);
  if (res.ok) {
    let comment = await res.json();
    document.getElementById("comment_id_txt").value = comment.id;
    document.getElementById("comment_text_txt").value = comment.text;
    document.getElementById("comment_postId_txt").value = comment.postId;
  }
}

function clearCommentForm() {
  document.getElementById("comment_id_txt").value = "";
  document.getElementById("comment_text_txt").value = "";
  document.getElementById("comment_postId_txt").value = "";
}

// Load cả posts và comments khi trang load
LoadData();
LoadComments();
