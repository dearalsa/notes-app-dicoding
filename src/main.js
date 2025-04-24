import './style.css';

class AppBar extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            <style>
                .app-bar {
                    background-color: rgb(106, 40, 40);
                    padding: 10px;
                    text-align: center;
                    color: white;
                    font-size: 15px;
                    font-family: "Grandstander", cursive;
                    border-radius: 8px 8px 0 0;
                    letter-spacing: 5px;
                }
            </style>
            <div class="app-bar">
                <h1>NOTES APP</h1>
            </div>
        `;
    }
}

customElements.define('app-bar', AppBar);

class NoteItem extends HTMLElement {
    connectedCallback() {
        this.render();
    }

    render() {
        this.innerHTML = `
            <div class="note-item">
                <h3>${this.getAttribute("title") || "Untitled"}</h3>
                <p>${this.getAttribute("body") || "No content available"}</p>
                <div class="buttons">
                    <button class="delete-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/></svg>
                    </button>
                </div>
            </div>
        `;

        this.querySelector(".delete-btn").addEventListener("click", () => {
            this.dispatchEvent(new CustomEvent("delete-note", {
                detail: { id: this.getAttribute("id") },
                bubbles: true,
                composed: true,
            }));
        });
    }
}

customElements.define("note-item", NoteItem);

class NotesApp extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.notes = [];
    }

    async connectedCallback() {
        await this.fetchNotes();
    }

    async fetchNotes() {
        const loadingElement = document.getElementById('loading');
        if (loadingElement) {
            loadingElement.classList.remove('hidden');
        }

        try {
            const response = await fetch("https://notes-api.dicoding.dev/v2/notes");
            if (!response.ok) throw new Error("Gagal mengambil data dari API");

            const result = await response.json();
            this.notes = result.data || [];
        } catch (error) {
            console.warn("Fetch error:", error);
            this.notes = [];
            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: "Gagal memuat catatan, silahkan coba lagi 😵‍💫",
            });
        } finally {
            setTimeout(() => loadingElement.classList.add('hidden'), 1000);
        }
        this.render();
        this.setupEventListeners();
    }

    async addNoteToAPI(title, body) {
        try {
            const response = await fetch("https://notes-api.dicoding.dev/v2/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, body }),
            });

            if (!response.ok) {
                const errorResponse = await response.json();
                throw new Error(errorResponse.message || "Gagal menambahkan catatan");
            }

            await this.fetchNotes();
            Swal.fire({
                icon: "success",
                title: "Yey berhasil!",
                text: "Catatan kamu berhasil di tambahkan 🤩",
            });
        } catch (error) {
            console.warn("Error adding note:", error);
            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: "Kamu tidak bisa menambahkan catatan, silahkan coba lagi ☹️",
            });
        }
    }

    async deleteNoteFromAPI(noteId) {
        try {
            const response = await fetch(`https://notes-api.dicoding.dev/v2/notes/${noteId}`, {
                method: "DELETE",
            });

        if (!response.ok) {
            const errorResponse = await response.json();
            throw new Error(errorResponse.message || "Gagal menghapus catatan");
        }

        this.notes = this.notes.filter(note => note.id !== noteId);
        this.renderNotes();

        Swal.fire({
            icon: "success",
            title: "Terhapus!",
            text: "Catatan sudah dihapus 😄",
        });
    } catch(error) {
        console.warn("Gagal menghapus catatan:", error);
        Swal.fire({
            icon: "error",
            title: "Gagal",
            text: "Tidak dapat menghapus catatan, coba lagi 😓",
        });
    }
}

render() {
    this.shadowRoot.innerHTML = `
        <style>
            :host {
                font-family: "Averia Sans Libre", serif;
                display: block;
                max-width: 700px;
                margin: auto;
                background: white;
                border-radius: 8px;
                box-shadow: 1px 5px 9px rgba(0, 0, 0, 0.37);
                padding: 10px;
            }
            
            h2 {
                font-family: "Averia Sans Libre", serif;
                text-align: center;
                color:rgb(0, 0, 0);
                margin-bottom: 20px;
                font-size: 23px;
            }
    
            .note-container {
                padding: 15px;
            }
    
            .note-form {
                display: flex;
                flex-direction: column;
                gap: 20px;
                padding: 20px;
                background:rgb(255, 255, 255);
                border-radius: 10px;
                box-shadow: 0px 0px 0px rgba(0, 0, 0, 0.1);
            }
    
            .note-form input,
            .note-form textarea {
                box-sizing: border-box;
                font-family: "Averia Sans Libre", serif;
                padding: 12px 21px;
                border: 1px solid rgb(0, 0, 0);
                border-radius: 15px;
                font-size: 16px;
            }

            .note-form button {
                font-family: "Averia Sans Libre", serif;
                background-color: rgb(106, 40, 40);
                color: white;
                border: none;
                padding: 10px;
                border-radius: 10px;
                cursor: pointer;
            }

            .note-form button:hover {
                background-color: rgb(111, 45, 45);
            }

            .note-item {
                background: rgba(253, 253, 253, 0.96);
                border-radius: 15px;
                padding: 15px;
                margin: 10px 19px;
                box-shadow: 1px 2px 1px 2px rgba(0, 0, 0, 0.41);
                position: relative;
            }
  
            .note-item h3 {
                margin: 0 0 10px 0;
                font-size: 20px;
                color:rgb(29, 29, 29);
            }


            .note-item p {
                font-size: 15px;
                color: #555;
            }

            .buttons {
              display: flex;
              justify-content: center;
              margin-top: 15px;
            }

            .delete-btn {
              font-family: "Averia Sans Libre", serif;
              background-color: rgb(160, 63, 63);
              color: white;
              border: none;
              cursor: pointer;
              border-radius: 10px;
              padding: 12px 15px;
              transition: background-color 0.3s ease, transform 0.2s ease;
              font-size: 5px;
            }

            .delete-btn:hover {
              background-color: rgb(137, 53, 53);
              transform: scale(1.05)
            }


            #notes-list {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                gap: 20px;
                margin-top: 10px;
            }

            p {
                font-size: 15px;
                color: rgb(26, 25, 24);
            }

            textarea {
                resize: vertical;
                min-height: 100px;
            }
        </style>
        <app-bar></app-bar> 
        <h2>🖋️ Tulis catatan kamu disini!</h2>
        <div class="note-form">
            <input type="text" id="note-title" placeholder="Judul" />
            <textarea id="note-body" placeholder="Deskripsi"></textarea>
            <button id="add-note-btn">Add Note</button>
        </div>
        <div id="notes-list">${this.notes.length === 0 ? "<p>No notes available</p>" : ""}</div>
      `;

    this.renderNotes();
    this.setupEventListeners();
}

renderNotes() {
    const notesList = this.shadowRoot.querySelector("#notes-list");
    notesList.innerHTML = "";
    this.notes.forEach((note) => {
        const noteItem = document.createElement("note-item");
        noteItem.setAttribute("id", note.id);
        noteItem.setAttribute("title", note.title);
        noteItem.setAttribute("body", note.body);
        notesList.appendChild(noteItem);
    });
}

setupEventListeners() {
    this.shadowRoot.querySelector("#add-note-btn").replaceWith(this.shadowRoot.querySelector("#add-note-btn").cloneNode(true));
    this.shadowRoot.querySelector("#add-note-btn").addEventListener("click", async () => {
        const title = this.shadowRoot.querySelector("#note-title").value.trim();
        const body = this.shadowRoot.querySelector("#note-body").value.trim();

        if (!title || !body) {
            Swal.fire({
                icon: "warning",
                title: "Input Invalid",
                text: "Judul dan Deskripsi tidak boleh kosong !🤬",
            });
            return;
        }

        await this.addNoteToAPI(title, body);
        this.shadowRoot.querySelector("#note-title").value = "";
        this.shadowRoot.querySelector("#note-body").value = "";
    });

    this.shadowRoot.addEventListener("delete-note", async (event) => {
        const noteId = event.detail.id;
        if (noteId) await this.deleteNoteFromAPI(noteId);
    });
}
}

customElements.define("notes-app", NotesApp);