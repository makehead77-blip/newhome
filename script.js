import { db } from './firebase-config.js';
import { doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";

document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let appState = {
        categories: []
    };

    // Edit State Trackers
    let isEditingCategory = false;
    let editingCategoryId = null;

    let isEditingItem = false;
    let editingItemCategoryId = null;
    let editingItemId = null;

    // --- DOM Elements ---
    const categoryList = document.getElementById('categoryList');
    const grandTotalEl = document.getElementById('grandTotal');
    const emptyState = document.querySelector('.empty-state');
    const categoryBreakdown = document.getElementById('categoryBreakdown');

    // Buttons
    const addCategoryBtn = document.getElementById('addCategoryBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Category Modal
    const categoryModal = document.getElementById('categoryModal');
    const saveCategoryBtn = document.getElementById('saveCategoryBtn');
    const categoryNameInput = document.getElementById('categoryNameInput');
    const closeCategoryModalBtns = document.querySelectorAll('#categoryModal .close-modal, #categoryModal .close-modal-btn');

    // Item Modal
    const itemModal = document.getElementById('itemModal');
    const saveItemBtn = document.getElementById('saveItemBtn');
    const itemNameInput = document.getElementById('itemNameInput');
    const itemPriceInput = document.getElementById('itemPriceInput');
    const itemLinkInput = document.getElementById('itemLinkInput');
    const currentItemCategoryIdInput = document.getElementById('currentItemCategoryId');
    const closeItemModalBtns = document.querySelectorAll('#itemModal .close-modal, #itemModal .close-modal-btn');

    // --- Event Listeners ---

    // Open Add Category Modal
    addCategoryBtn.addEventListener('click', () => {
        isEditingCategory = false;
        editingCategoryId = null;
        document.querySelector('#categoryModal h3').textContent = '카테고리 추가';
        categoryNameInput.value = '';
        openModal(categoryModal);
        categoryNameInput.focus();
    });

    // Save Category
    saveCategoryBtn.addEventListener('click', () => {
        const name = categoryNameInput.value.trim();
        if (name) {
            if (isEditingCategory) {
                updateCategory(editingCategoryId, name);
            } else {
                addCategory(name);
            }
            closeModal(categoryModal);
        }
    });

    // Save Item
    saveItemBtn.addEventListener('click', () => {
        const categoryId = currentItemCategoryIdInput.value;
        const name = itemNameInput.value.trim();
        const price = parseInt(itemPriceInput.value) || 0;
        let link = itemLinkInput.value.trim();

        if (name) {
            // Basic URL validation/fix
            if (link && !link.startsWith('http://') && !link.startsWith('https://')) {
                link = 'https://' + link;
            }

            if (isEditingItem) {
                updateItem(editingItemCategoryId, editingItemId, { name, price, link });
            } else {
                addItem(categoryId, { name, price, link });
            }
            closeModal(itemModal);
        }
    });

    // Close Modals
    closeCategoryModalBtns.forEach(btn => btn.addEventListener('click', () => closeModal(categoryModal)));
    closeItemModalBtns.forEach(btn => btn.addEventListener('click', () => closeModal(itemModal)));

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === categoryModal) closeModal(categoryModal);
        if (e.target === itemModal) closeModal(itemModal);
    });

    // Controls
    resetBtn.addEventListener('click', () => {
        if (confirm('모든 데이터가 삭제됩니다. 계속하시겠습니까?')) {
            appState.categories = [];
            saveState();
            // Render is handled by onSnapshot
        }
    });

    // --- Functions ---

    function openModal(modal) {
        modal.classList.add('active');
    }

    function closeModal(modal) {
        modal.classList.remove('active');
    }

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    function addCategory(name) {
        // Check for duplicates
        if (appState.categories.some(cat => cat.name === name)) {
            alert('이미 존재하는 카테고리 이름입니다.');
            return;
        }

        const newCategory = {
            id: generateId(),
            name: name,
            items: []
        };
        appState.categories.push(newCategory);
        saveState();
    }

    function updateCategory(id, newName) {
        // Check for duplicates (excluding self)
        if (appState.categories.some(cat => cat.name === newName && cat.id !== id)) {
            alert('이미 존재하는 카테고리 이름입니다.');
            return;
        }

        const category = appState.categories.find(cat => cat.id === id);
        if (category) {
            category.name = newName;
            saveState();
        }
    }

    function deleteCategory(id) {
        if (confirm('이 카테고리와 모든 품목을 삭제하시겠습니까?')) {
            appState.categories = appState.categories.filter(cat => cat.id !== id);
            saveState();
        }
    }

    function addItem(categoryId, item) {
        const category = appState.categories.find(cat => cat.id === categoryId);
        if (category) {
            category.items.push({
                id: generateId(),
                ...item
            });
            saveState();
        }
    }

    function updateItem(categoryId, itemId, newItemData) {
        const category = appState.categories.find(cat => cat.id === categoryId);
        if (category) {
            const itemIndex = category.items.findIndex(item => item.id === itemId);
            if (itemIndex > -1) {
                category.items[itemIndex] = { ...category.items[itemIndex], ...newItemData };
                saveState();
            }
        }
    }

    function deleteItem(categoryId, itemId) {
        const category = appState.categories.find(cat => cat.id === categoryId);
        if (category) {
            category.items = category.items.filter(item => item.id !== itemId);
            saveState();
        }
    }

    function calculateTotal() {
        let total = 0;
        appState.categories.forEach(cat => {
            cat.items.forEach(item => {
                total += item.price;
            });
        });
        return total;
    }

    function formatCurrency(amount) {
        return amount.toLocaleString('ko-KR');
    }

    // --- Firebase Sync ---
    // --- Firebase Sync ---
    const DOC_ID = 'checklist-data'; // Fixed ID for single-document sync
    let docRef = null;

    if (db) {
        try {
            docRef = doc(db, 'user-data', 'latest');
        } catch (e) {
            console.error("Failed to create docRef:", e);
        }
    } else {
        console.warn("DB is not initialized. Sync will be disabled.");
        // Optional: Show a UI banner
        const banner = document.createElement('div');
        banner.style.cssText = 'background: #fee2e2; color: #b91c1c; padding: 10px; text-align: center; position: fixed; top: 0; left: 0; right: 0; z-index: 9999;';
        banner.textContent = 'Firebase 설정 오류: firebase-config.js에 API 키를 입력해주세요.';
        document.body.prepend(banner);
    }

    async function saveState() {
        if (!db || !docRef) {
            console.error("Firebase DB or DocRef not initialized");
            return;
        }
        try {
            await setDoc(docRef, appState);
        } catch (e) {
            console.error('Error writing document: ', e);
            alert('저장에 실패했습니다. 인터넷 연결을 확인해주세요.');
        }
    }

    function initializeRealtimeSync() {
        if (!db || !docRef) {
            console.error("Firebase DB or DocRef not initialized");
            return;
        }
        // Use onSnapshot for real-time updates (which covers "load on start" and "sync")
        onSnapshot(docRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                console.log("Current data: ", data);
                if (data.categories) {
                    appState = data;
                    render();
                }
            } else {
                console.log("No such document!");
                // Optional: Initialize empty if needed, or just let it be handled by default empty state
            }
        });
    }



    // --- Rendering ---

    function render() {
        // Clear list
        categoryList.innerHTML = '';

        // Render Empty State
        if (!appState.categories || appState.categories.length === 0) {
            categoryList.appendChild(emptyState);
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
        }

        // Render Categories
        if (appState.categories) {
            appState.categories.forEach(category => {
                const catTotal = category.items ? category.items.reduce((sum, item) => sum + item.price, 0) : 0;

                const card = document.createElement('div');
                card.className = 'category-card';

                // Header
                const header = document.createElement('div');
                header.className = 'cat-header';
                header.innerHTML = `
                    <div class="cat-title">
                        <h3>${category.name}</h3>
                        <span class="cat-total">₩${formatCurrency(catTotal)}</span>
                    </div>
                    <div class="cat-actions">
                        <button class="btn btn-icon btn-edit" title="카테고리 수정">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="btn btn-icon btn-delete" title="카테고리 삭제">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                `;

                header.querySelector('.btn-edit').addEventListener('click', () => {
                    isEditingCategory = true;
                    editingCategoryId = category.id;
                    document.querySelector('#categoryModal h3').textContent = '카테고리 수정';
                    categoryNameInput.value = category.name;
                    openModal(categoryModal);
                    categoryNameInput.focus();
                });

                header.querySelector('.btn-delete').addEventListener('click', () => deleteCategory(category.id));

                // Item List
                const itemList = document.createElement('ul');
                itemList.className = 'item-list';

                if (category.items) {
                    category.items.forEach(item => {
                        const li = document.createElement('li');
                        li.className = 'item-row';

                        let linkHtml = '';
                        if (item.link) {
                            linkHtml = `<a href="${item.link}" target="_blank" class="item-link" title="구매 링크 이동"><i class="fa-solid fa-link"></i> 링크</a>`;
                        }

                        li.innerHTML = `
                            <div class="item-info">
                                <div class="item-name">${item.name}</div>
                                <div class="item-meta">
                                    ${linkHtml}
                                </div>
                            </div>
                            <div class="item-price">
                                ₩${formatCurrency(item.price)}
                            </div>
                            <div class="item-actions">
                                <button class="btn btn-icon btn-edit item-edit-btn" title="품목 수정">
                                    <i class="fa-solid fa-pen"></i>
                                </button>
                                <button class="btn btn-icon btn-delete item-delete-btn" title="품목 삭제">
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                        `;

                        li.querySelector('.item-edit-btn').addEventListener('click', () => {
                            isEditingItem = true;
                            editingItemCategoryId = category.id;
                            editingItemId = item.id;
                            currentItemCategoryIdInput.value = category.id;

                            document.querySelector('#itemModal h3').textContent = '품목 수정';
                            itemNameInput.value = item.name;
                            itemPriceInput.value = item.price;
                            itemLinkInput.value = item.link || '';

                            openModal(itemModal);
                            itemNameInput.focus();
                        });

                        li.querySelector('.item-delete-btn').addEventListener('click', () => deleteItem(category.id, item.id));
                        itemList.appendChild(li);
                    });
                }

                // Footer (Add Item Button)
                const footer = document.createElement('div');
                footer.className = 'card-footer';
                const addItemBtn = document.createElement('button');
                addItemBtn.className = 'btn add-item-btn';
                addItemBtn.innerHTML = '<i class="fa-solid fa-plus"></i> 품목 추가';
                addItemBtn.addEventListener('click', () => {
                    isEditingItem = false;
                    editingItemCategoryId = null;
                    editingItemId = null;
                    document.querySelector('#itemModal h3').textContent = '품목 추가';

                    currentItemCategoryIdInput.value = category.id;
                    itemNameInput.value = '';
                    itemPriceInput.value = '';
                    itemLinkInput.value = '';
                    openModal(itemModal);
                    itemNameInput.focus();
                });
                footer.appendChild(addItemBtn);

                card.appendChild(header);
                card.appendChild(itemList);
                card.appendChild(footer);
                categoryList.appendChild(card);
            });
        }

        // Update Grand Total and Breakdown
        const grandTotal = calculateTotal();
        grandTotalEl.textContent = formatCurrency(grandTotal);

        // Render Breakdown
        categoryBreakdown.innerHTML = '';
        if (appState.categories && appState.categories.length > 0) {
            appState.categories.forEach(cat => {
                const catTotal = cat.items ? cat.items.reduce((sum, item) => sum + item.price, 0) : 0;
                const row = document.createElement('div');
                row.className = 'breakdown-row';
                row.innerHTML = `
                    <span class="breakdown-name">${cat.name}</span>
                    <span class="breakdown-amount">₩${formatCurrency(catTotal)}</span>
                `;
                categoryBreakdown.appendChild(row);
            });
        }
    }

    // Start Realtime Sync
    initializeRealtimeSync();
});
