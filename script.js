// Global variables
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let currentSort = null;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const itemsPerPageSelect = document.getElementById('itemsPerPage');
const productsBody = document.getElementById('productsBody');
const pagination = document.getElementById('pagination');
const info = document.getElementById('info');
const loading = document.getElementById('loading');
const tableContainer = document.getElementById('tableContainer');

// Sort buttons
const sortPriceAsc = document.getElementById('sortPriceAsc');
const sortPriceDesc = document.getElementById('sortPriceDesc');
const sortNameAsc = document.getElementById('sortNameAsc');
const sortNameDesc = document.getElementById('sortNameDesc');

// API URL
const API_URL = 'https://api.escuelajs.co/api/v1/products';

/**
 * Hàm getAll - Lấy tất cả sản phẩm từ API
 */
async function getAll() {
    try {
        // Hiển thị loading
        loading.style.display = 'block';
        tableContainer.style.display = 'none';
        pagination.style.display = 'none';
        info.style.display = 'none';

        // Fetch data từ API
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error('Không thể tải dữ liệu từ API');
        }

        const data = await response.json();
        
        // Lưu data vào biến global
        allProducts = data;
        filteredProducts = [...allProducts];

        // Ẩn loading, hiển thị table
        loading.style.display = 'none';
        tableContainer.style.display = 'block';
        pagination.style.display = 'flex';
        info.style.display = 'block';

        // Render sản phẩm
        renderProducts();

    } catch (error) {
        console.error('Error:', error);
        loading.innerHTML = `<p style="color: red;">Lỗi: ${error.message}</p>`;
    }
}

/**
 * Render danh sách sản phẩm
 */
function renderProducts() {
    // Clear table body
    productsBody.innerHTML = '';

    // Tính toán pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);

    // Kiểm tra nếu không có sản phẩm
    if (productsToShow.length === 0) {
        productsBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; font-size: 16px;">
                    Không tìm thấy sản phẩm nào
                </td>
            </tr>
        `;
        pagination.innerHTML = '';
        info.innerHTML = '';
        return;
    }

    // Render từng sản phẩm
    productsToShow.forEach(product => {
        const row = document.createElement('tr');
        
        // Lấy hình ảnh đầu tiên, nếu không có thì dùng placeholder
        const imageUrl = product.images && product.images.length > 0 
            ? product.images[0].replace(/[\[\]"]/g, '') 
            : 'https://via.placeholder.com/80';

        row.innerHTML = `
            <td>${product.id}</td>
            <td>
                <img src="${imageUrl}" alt="${product.title}" class="product-image" 
                     onerror="this.src='https://via.placeholder.com/80'">
            </td>
            <td class="product-name">${product.title}</td>
            <td class="product-price">$${product.price}</td>
            <td class="product-description">${product.description || 'Không có mô tả'}</td>
            <td>
                <span class="product-category">
                    ${product.category?.name || 'Chưa phân loại'}
                </span>
            </td>
        `;

        productsBody.appendChild(row);
    });

    // Render pagination
    renderPagination();

    // Render info
    renderInfo();
}

/**
 * Render pagination buttons
 */
function renderPagination() {
    pagination.innerHTML = '';

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    if (totalPages <= 1) {
        return;
    }

    // Nút Previous
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '«';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => goToPage(currentPage - 1);
    pagination.appendChild(prevBtn);

    // Hiển thị các trang
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    // Nút trang đầu
    if (startPage > 1) {
        const firstBtn = document.createElement('button');
        firstBtn.textContent = '1';
        firstBtn.onclick = () => goToPage(1);
        pagination.appendChild(firstBtn);

        if (startPage > 2) {
            const dots = document.createElement('button');
            dots.textContent = '...';
            dots.disabled = true;
            pagination.appendChild(dots);
        }
    }

    // Các nút trang
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.className = i === currentPage ? 'active' : '';
        pageBtn.onclick = () => goToPage(i);
        pagination.appendChild(pageBtn);
    }

    // Nút trang cuối
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dots = document.createElement('button');
            dots.textContent = '...';
            dots.disabled = true;
            pagination.appendChild(dots);
        }

        const lastBtn = document.createElement('button');
        lastBtn.textContent = totalPages;
        lastBtn.onclick = () => goToPage(totalPages);
        pagination.appendChild(lastBtn);
    }

    // Nút Next
    const nextBtn = document.createElement('button');
    nextBtn.textContent = '»';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => goToPage(currentPage + 1);
    pagination.appendChild(nextBtn);
}

/**
 * Chuyển đến trang cụ thể
 */
function goToPage(page) {
    currentPage = page;
    renderProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Render thông tin
 */
function renderInfo() {
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(currentPage * itemsPerPage, filteredProducts.length);
    const total = filteredProducts.length;

    info.innerHTML = `Hiển thị ${startIndex}-${endIndex} trong tổng số ${total} sản phẩm`;
}

/**
 * Tìm kiếm sản phẩm theo title - onChange
 */
function searchProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }

    // Reset về trang 1 khi tìm kiếm
    currentPage = 1;

    // Áp dụng lại sort nếu có
    if (currentSort) {
        applySorting(currentSort);
    }

    renderProducts();
}

/**
 * Sắp xếp sản phẩm
 */
function sortProducts(type) {
    currentSort = type;
    applySorting(type);
    renderProducts();
}

/**
 * Áp dụng sắp xếp
 */
function applySorting(type) {
    switch(type) {
        case 'priceAsc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'priceDesc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'nameAsc':
            filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'nameDesc':
            filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
            break;
    }
}

/**
 * Thay đổi số lượng items per page
 */
function changeItemsPerPage() {
    itemsPerPage = parseInt(itemsPerPageSelect.value);
    currentPage = 1;
    renderProducts();
}

// Event Listeners
searchInput.addEventListener('input', searchProducts);
itemsPerPageSelect.addEventListener('change', changeItemsPerPage);

// Sort buttons
sortPriceAsc.addEventListener('click', () => sortProducts('priceAsc'));
sortPriceDesc.addEventListener('click', () => sortProducts('priceDesc'));
sortNameAsc.addEventListener('click', () => sortProducts('nameAsc'));
sortNameDesc.addEventListener('click', () => sortProducts('nameDesc'));

// Khởi chạy app khi DOM loaded
document.addEventListener('DOMContentLoaded', () => {
    getAll();
});