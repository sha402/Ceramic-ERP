/* ========================================
   CERAMIC ERP - MAIN APPLICATION
======================================== */

const content = document.getElementById("content");
const modalOverlay = document.getElementById("modalOverlay");
const modalBody = document.getElementById("modalBody");
const modalTitle = document.getElementById("modalTitle");

let currentPage = "dashboard";
let searchQuery = "";

const pageTitles = {
    dashboard: ["لوحة التحكم", "نظرة عامة على المخزون"],
    products: ["المنتجات والأصناف", "إدارة جميع الأصناف"],
    warehouses: ["المخازن", "إدارة مواقع التخزين"],
    movements: ["حركة المخزون", "تسجيل ومتابعة حركة الأصناف"],
    production: ["الإنتاج", "إدارة عمليات الإنتاج"],
    suppliers: ["الموردين", "إدارة بيانات الموردين"],
    stocktaking: ["الجرد", "مراجعة المخزون الفعلي"],
    reports: ["التقارير", "تحليلات المخزون"],
    warehouse3d: ["المخزن 3D", "تصور المخزن بشكل ثلاثي الأبعاد"]
};

/* ========================================
   HELPERS
======================================== */

function money(value) {
    return Number(value || 0).toLocaleString("ar-EG") + " ج.م";
}

function number(value) {
    return Number(value || 0).toLocaleString("ar-EG");
}

function dateText(value) {
    return new Date(value).toLocaleDateString("ar-EG");
}

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function toast(message, type = "success") {

    const toastEl = document.createElement("div");

    toastEl.className = `toast ${type}`;
    toastEl.textContent = message;

    document.getElementById("toastContainer")
        .appendChild(toastEl);

    setTimeout(() => toastEl.remove(), 3500);
}

function openModal(title, html) {

    modalTitle.textContent = title;
    modalBody.innerHTML = html;

    modalOverlay.classList.add("open");
}

function closeModal() {
    modalOverlay.classList.remove("open");
}

function statusBadge(product) {

    if (product.quantity <= 0) {
        return `<span class="badge danger">نفد المخزون</span>`;
    }

    if (product.quantity <= product.min) {
        return `<span class="badge warning">مخزون منخفض</span>`;
    }

    return `<span class="badge success">متوفر</span>`;
}

function getWarehouseName(id, warehouses) {

    return warehouses.find(w => w.id === Number(id))?.name
        || "غير محدد";
}

function filterData(items) {

    if (!searchQuery) return items;

    const query = searchQuery.toLowerCase();

    return items.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(query)
        )
    );
}

function productTypeLabel(type) {

    const labels = {
        raw: "مواد خام",
        material: "مستلزمات إنتاج",
        finished: "منتج نهائي",
        spare: "قطع غيار"
    };

    return labels[type] || type;
}

/* ========================================
   NAVIGATION
======================================== */

document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", () => {

        currentPage = button.dataset.page;

        document.querySelectorAll(".nav-item")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        const title = pageTitles[currentPage];

        document.getElementById("pageTitle").textContent = title[0];
        document.getElementById("pageSubtitle").textContent = title[1];

        document.getElementById("sidebar").classList.remove("open");

        renderPage();
    });
});

document.getElementById("menuToggle").onclick = () => {
    document.getElementById("sidebar").classList.toggle("open");
};

document.getElementById("modalClose").onclick = closeModal;

modalOverlay.addEventListener("click", event => {
    if (event.target === modalOverlay) closeModal();
});

document.getElementById("globalSearch").addEventListener("input", event => {

    searchQuery = event.target.value.trim();

    renderPage();
});

/* ========================================
   ROUTER
======================================== */

async function renderPage() {

    switch (currentPage) {

        case "dashboard":
            await renderDashboard();
            break;

        case "products":
            await renderProducts();
            break;

        case "warehouses":
            await renderWarehouses();
            break;

        case "movements":
            await renderMovements();
            break;

        case "production":
            await renderProduction();
            break;

        case "suppliers":
            await renderSuppliers();
            break;

        case "stocktaking":
            await renderStocktaking();
            break;

        case "reports":
            await renderReports();
            break;

        case "warehouse3d":
            render3D();
            break;
    }
}

/* ========================================
   DASHBOARD
======================================== */

async function renderDashboard() {

    const products = await DB.getAll("products");
    const movements = await DB.getAll("movements");
    const warehouses = await DB.getAll("warehouses");

    const totalProducts = products.length;

    const totalQuantity = products.reduce(
        (sum, p) => sum + Number(p.quantity || 0),
        0
    );

    const totalValue = products.reduce(
        (sum, p) => sum + Number(p.quantity || 0) * Number(p.cost || 0),
        0
    );

    const lowStock = products.filter(
        p => p.quantity <= p.min
    ).length;

    const recentMovements = movements
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 6);

    content.innerHTML = `

        <div class="section-heading">
            <div>
                <h3>أهلاً بك في نظام إدارة مصنع السيراميك</h3>
                <p>متابعة المخزون والإنتاج في مكان واحد</p>
            </div>

            <button class="btn btn-primary" onclick="openMovementModal()">
                + حركة مخزون جديدة
            </button>
        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <div class="stat-top">
                    <span>إجمالي الأصناف</span>
                    <div class="stat-icon gold-bg">▣</div>
                </div>
                <h2>${number(totalProducts)}</h2>
                <p>صنف مسجل بالنظام</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    <span>إجمالي الكميات</span>
                    <div class="stat-icon blue-bg">◫</div>
                </div>
                <h2>${number(totalQuantity)}</h2>
                <p>وحدة مخزنية</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    <span>قيمة المخزون</span>
                    <div class="stat-icon green-bg">◈</div>
                </div>
                <h2>${money(totalValue)}</h2>
                <p>القيمة التقديرية الحالية</p>
            </div>

            <div class="stat-card">
                <div class="stat-top">
                    <span>أصناف منخفضة</span>
                    <div class="stat-icon red-bg">⚠</div>
                </div>
                <h2>${number(lowStock)}</h2>
                <p>تحتاج إعادة طلب</p>
            </div>

        </div>

        <div class="dashboard-grid">

            <div class="panel chart-panel">
                <div class="section-heading">
                    <h3>حركة المخزون</h3>
                    <p>الوارد والصادر أسبوعياً</p>
                </div>

                <canvas id="inventoryChart"></canvas>
            </div>

            <div class="panel chart-panel">
                <div class="section-heading">
                    <h3>توزيع الأصناف</h3>
                </div>

                <canvas id="categoryChart"></canvas>
            </div>

        </div>

        <div class="bottom-grid">

            <div class="panel">
                <div class="section-heading">
                    <h3>آخر حركات المخزون</h3>
                    <button class="btn btn-secondary btn-sm"
                        onclick="navigate('movements')">
                        عرض الكل
                    </button>
                </div>

                ${movementTable(recentMovements)}
            </div>

            <div class="panel">
                <div class="section-heading">
                    <h3>تنبيهات المخزون</h3>
                </div>

                ${lowStockList(products)}
            </div>

        </div>

    `;

    createInventoryChart(
        document.getElementById("inventoryChart"),
        movements
    );

    createCategoryChart(
        document.getElementById("categoryChart"),
        products
    );
}

function lowStockList(products) {

    const low = products.filter(p => p.quantity <= p.min);

    if (!low.length) {
        return `
            <div class="empty-state">
                <span>✓</span>
                جميع الأصناف في مستوى آمن
            </div>
        `;
    }

    return low.slice(0, 7).map(p => `
        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            padding:12px 0;
            border-bottom:1px solid var(--border);
        ">
            <div>
                <strong style="font-size:12px">
                    ${escapeHTML(p.name)}
                </strong>
                <small style="display:block;color:var(--muted)">
                    ${escapeHTML(p.code)}
                </small>
            </div>

            <span class="badge warning">
                ${number(p.quantity)} ${escapeHTML(p.unit)}
            </span>
        </div>
    `).join("");
}

/* ========================================
   MOVEMENT TABLE
======================================== */

function movementTable(movements) {

    if (!movements.length) {
        return `<div class="empty-state">لا توجد حركات مسجلة</div>`;
    }

    return `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>رقم الحركة</th>
                        <th>الصنف</th>
                        <th>النوع</th>
                        <th>الكمية</th>
                        <th>التاريخ</th>
                    </tr>
                </thead>

                <tbody>
                    ${movements.map(m => `
                        <tr>
                            <td>#${m.id}</td>
                            <td>${escapeHTML(m.productName)}</td>
                            <td>${movementBadge(m.type)}</td>
                            <td>${number(m.quantity)}</td>
                            <td>${dateText(m.date)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function movementBadge(type) {

    const labels = {
        IN: ["وارد", "success"],
        OUT: ["صادر", "danger"],
        TRANSFER: ["تحويل", "info"],
        PROD_IN: ["إنتاج", "success"],
        RETURN: ["مرتجع", "warning"],
        ADJUST: ["تسوية", "neutral"]
    };

    const info = labels[type] || ["غير معروف", "neutral"];

    return `<span class="badge ${info[1]}">${info[0]}</span>`;
}

/* ========================================
   PRODUCTS
======================================== */

async function renderProducts() {

    const products = filterData(await DB.getAll("products"));
    const warehouses = await DB.getAll("warehouses");

    content.innerHTML = `

        <div class="section-heading">

            <div>
                <h3>قائمة المنتجات</h3>
                <p>إدارة جميع الأصناف داخل المصنع</p>
            </div>

            <div class="action-group">
                <button class="btn btn-secondary" onclick="exportProducts()">
                    تصدير CSV
                </button>

                <button class="btn btn-primary" onclick="openProductModal()">
                    + إضافة صنف
                </button>
            </div>

        </div>

        <div class="filters">
            <input class="filter-input"
                id="productFilter"
                placeholder="بحث بالاسم أو الكود..."
                value="${escapeHTML(searchQuery)}">

            <select class="filter-input" id="categoryFilter">
                <option value="">كل التصنيفات</option>
                <option>مواد خام</option>
                <option>مستلزمات إنتاج</option>
                <option>تعبئة وتغليف</option>
                <option>منتج نهائي</option>
                <option>قطع غيار</option>
            </select>
        </div>

        <div class="panel">
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>الصنف</th>
                            <th>الكود</th>
                            <th>التصنيف</th>
                            <th>المخزن</th>
                            <th>الرصيد</th>
                            <th>الحد الأدنى</th>
                            <th>التكلفة</th>
                            <th>الحالة</th>
                            <th>إجراءات</th>
                        </tr>
                    </thead>

                    <tbody id="productsBody">
                        ${productRows(products, warehouses)}
                    </tbody>
                </table>
            </div>
        </div>

    `;

    document.getElementById("productFilter").addEventListener("input", async e => {
        searchQuery = e.target.value;
        renderProducts();
    });

    document.getElementById("categoryFilter").addEventListener("change", async e => {

        const all = await DB.getAll("products");

        const selected = e.target.value;

        const filtered = selected
            ? all.filter(p => p.category === selected)
            : all;

        const searched = searchQuery
            ? filtered.filter(p =>
                `${p.name} ${p.code}`.toLowerCase()
                    .includes(searchQuery.toLowerCase())
            )
            : filtered;

        document.getElementById("productsBody").innerHTML =
            productRows(searched, warehouses);
    });
}

function productRows(products, warehouses) {

    if (!products.length) {
        return `<tr><td colspan="9">لا توجد أصناف</td></tr>`;
    }

    return products.map(p => `
        <tr>

            <td>
                <div class="product-cell">
                    <div class="product-icon">▣</div>
                    <div>
                        <strong>${escapeHTML(p.name)}</strong>
                        ${p.size ? `<small style="display:block;color:var(--muted)">${escapeHTML(p.size)}</small>` : ""}
                    </div>
                </div>
            </td>

            <td>${escapeHTML(p.code)}</td>

            <td>${escapeHTML(p.category)}</td>

            <td>${escapeHTML(getWarehouseName(p.warehouse, warehouses))}</td>

            <td>${number(p.quantity)} ${escapeHTML(p.unit)}</td>

            <td>${number(p.min)}</td>

            <td>${money(p.cost)}</td>

            <td>${statusBadge(p)}</td>

            <td>
                <div class="action-group">
                    <button class="btn btn-secondary btn-sm"
                        onclick="editProduct(${p.id})">تعديل</button>

                    <button class="btn btn-danger btn-sm"
                        onclick="deleteProduct(${p.id})">حذف</button>
                </div>
            </td>

        </tr>
    `).join("");
}

/* Product Modal */

async function openProductModal(product = null) {

    const warehouses = await DB.getAll("warehouses");

    openModal(
        product ? "تعديل الصنف" : "إضافة صنف جديد",

        `
        <form id="productForm">

            <div class="form-grid">

                <div class="form-group">
                    <label>كود الصنف</label>
                    <input name="code" required
                        value="${escapeHTML(product?.code || "")}">
                </div>

                <div class="form-group">
                    <label>اسم الصنف</label>
                    <input name="name" required
                        value="${escapeHTML(product?.name || "")}">
                </div>

                <div class="form-group">
                    <label>التصنيف</label>
                    <select name="category">
                        ${[
                            "مواد خام",
                            "مستلزمات إنتاج",
                            "تعبئة وتغليف",
                            "منتج نهائي",
                            "قطع غيار"
                        ].map(cat => `
                            <option ${product?.category === cat ? "selected" : ""}>
                                ${cat}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group">
                    <label>نوع الصنف</label>
                    <select name="type">
                        <option value="raw" ${product?.type === "raw" ? "selected" : ""}>مواد خام</option>
                        <option value="material" ${product?.type === "material" ? "selected" : ""}>مستلزمات</option>
                        <option value="finished" ${product?.type === "finished" ? "selected" : ""}>منتج نهائي</option>
                        <option value="spare" ${product?.type === "spare" ? "selected" : ""}>قطع غيار</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>الوحدة</label>
                    <input name="unit" required
                        value="${escapeHTML(product?.unit || "قطعة")}">
                </div>

                <div class="form-group">
                    <label>الكمية الحالية</label>
                    <input name="quantity" type="number" min="0" required
                        value="${product?.quantity ?? 0}">
                </div>

                <div class="form-group">
                    <label>الحد الأدنى</label>
                    <input name="min" type="number" min="0"
                        value="${product?.min ?? 0}">
                </div>

                <div class="form-group">
                    <label>الحد الأقصى</label>
                    <input name="max" type="number" min="0"
                        value="${product?.max ?? 0}">
                </div>

                <div class="form-group">
                    <label>تكلفة الوحدة</label>
                    <input name="cost" type="number" min="0" step=".01"
                        value="${product?.cost ?? 0}">
                </div>

                <div class="form-group">
                    <label>المخزن</label>
                    <select name="warehouse">
                        ${warehouses.map(w => `
                            <option value="${w.id}"
                                ${product?.warehouse == w.id ? "selected" : ""}>
                                ${escapeHTML(w.name)}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group">
                    <label>المقاس</label>
                    <input name="size"
                        value="${escapeHTML(product?.size || "")}">
                </div>

                <div class="form-group">
                    <label>اللون</label>
                    <input name="color"
                        value="${escapeHTML(product?.color || "")}">
                </div>

                <div class="form-group">
                    <label>درجة الجودة</label>
                    <input name="quality"
                        value="${escapeHTML(product?.quality || "")}">
                </div>

                <div class="form-group">
                    <label>متر مربع لكل كرتونة</label>
                    <input name="metersPerBox" type="number" step=".01"
                        value="${product?.metersPerBox || 0}">
                </div>

            </div>

            <div class="form-actions">

                <button class="btn btn-primary" type="submit">
                    حفظ البيانات
                </button>

                <button class="btn btn-secondary" type="button"
                    onclick="closeModal()">
                    إلغاء
                </button>

            </div>

        </form>
        `
    );

    document.getElementById("productForm").onsubmit = async event => {

        event.preventDefault();

        const form = new FormData(event.target);

        const data = {
            code: form.get("code").trim(),
            name: form.get("name").trim(),
            category: form.get("category"),
            type: form.get("type"),
            unit: form.get("unit"),
            quantity: Number(form.get("quantity")),
            min: Number(form.get("min")),
            max: Number(form.get("max")),
            cost: Number(form.get("cost")),
            warehouse: Number(form.get("warehouse")),
            size: form.get("size"),
            color: form.get("color"),
            quality: form.get("quality"),
            metersPerBox: Number(form.get("metersPerBox"))
        };

        const all = await DB.getAll("products");

        const duplicate = all.find(p =>
            p.code === data.code && p.id !== product?.id
        );

        if (duplicate) {
            toast("كود الصنف موجود بالفعل", "error");
            return;
        }

        if (product) {
            await DB.update("products", {
                ...product,
                ...data
            });
        } else {
            await DB.add("products", data);
        }

        closeModal();
        toast("تم حفظ الصنف بنجاح");
        renderPage();
    };
}

async function editProduct(id) {

    const product = await DB.get("products", id);

    openProductModal(product);
}

async function deleteProduct(id) {

    if (!confirm("هل أنت متأكد من حذف هذا الصنف؟")) return;

    await DB.delete("products", id);

    toast("تم حذف الصنف");
    renderProducts();
}
/* ========================================
   INVENTORY MOVEMENTS
======================================== */

async function renderMovements() {

    let movements = await DB.getAll("movements");

    movements.sort((a, b) => new Date(b.date) - new Date(a.date));

    movements = filterData(movements);

    content.innerHTML = `

        <div class="section-heading">

            <div>
                <h3>سجل حركة المخزون</h3>
                <p>جميع عمليات الاستلام والصرف والتحويل</p>
            </div>

            <button class="btn btn-primary"
                onclick="openMovementModal()">
                + تسجيل حركة
            </button>

        </div>

        <div class="panel">
            ${movementTable(movements)}
        </div>
    `;
}

async function openMovementModal() {

    const products = await DB.getAll("products");
    const warehouses = await DB.getAll("warehouses");

    openModal("تسجيل حركة مخزون", `

        <form id="movementForm">

            <div class="form-grid">

                <div class="form-group">
                    <label>نوع الحركة</label>

                    <select name="type" id="movementType">
                        <option value="IN">استلام وارد</option>
                        <option value="OUT">صرف</option>
                        <option value="TRANSFER">تحويل مخزن</option>
                        <option value="RETURN">مرتجع</option>
                        <option value="ADJUST">تسوية</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>الصنف</label>

                    <select name="productId" id="movementProduct" required>
                        ${products.map(p => `
                            <option value="${p.id}">
                                ${escapeHTML(p.name)} - ${escapeHTML(p.code)}
                                (رصيد ${number(p.quantity)})
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group">
                    <label>الكمية</label>
                    <input name="quantity" type="number" min="1" required>
                </div>

                <div class="form-group">
                    <label>المخزن</label>

                    <select name="warehouse" id="movementWarehouse">
                        ${warehouses.map(w => `
                            <option value="${w.id}">
                                ${escapeHTML(w.name)}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group" id="transferWarehouseGroup"
                    style="display:none">

                    <label>المخزن المحول إليه</label>

                    <select name="destinationWarehouse">
                        ${warehouses.map(w => `
                            <option value="${w.id}">
                                ${escapeHTML(w.name)}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group">
                    <label>رقم المستند</label>
                    <input name="reference" placeholder="INV-0001">
                </div>

                <div class="form-group full">
                    <label>ملاحظات</label>
                    <textarea name="notes" rows="2"></textarea>
                </div>

            </div>

            <div class="form-actions">
                <button class="btn btn-primary" type="submit">
                    تأكيد الحركة
                </button>
                <button class="btn btn-secondary" type="button"
                    onclick="closeModal()">إلغاء</button>
            </div>

        </form>
    `);

    const typeSelect = document.getElementById("movementType");

    typeSelect.onchange = () => {

        document.getElementById("transferWarehouseGroup")
            .style.display =
            typeSelect.value === "TRANSFER" ? "flex" : "none";
    };

    document.getElementById("movementForm").onsubmit =
        async event => {

            event.preventDefault();

            const form = new FormData(event.target);

            const productId = Number(form.get("productId"));
            const quantity = Number(form.get("quantity"));
            const type = form.get("type");

            const product = await DB.get("products", productId);

            if (!product || quantity <= 0) {
                toast("البيانات غير صحيحة", "error");
                return;
            }

            if (
                ["OUT", "TRANSFER"].includes(type) &&
                quantity > product.quantity
            ) {
                toast("الكمية المطلوبة أكبر من الرصيد", "error");
                return;
            }

            const sourceWarehouse =
                Number(form.get("warehouse"));

            let newQuantity = product.quantity;

            if (type === "IN" || type === "RETURN") {
                newQuantity += quantity;
            }

            if (type === "OUT") {
                newQuantity -= quantity;
            }

            if (type === "ADJUST") {
                newQuantity = quantity;
            }

            let newWarehouse = product.warehouse;

            if (type === "TRANSFER") {

                const destination =
                    Number(form.get("destinationWarehouse"));

                if (destination === sourceWarehouse) {
                    toast("اختر مخزنًا مختلفًا", "error");
                    return;
                }

                newWarehouse = destination;
            }

            await DB.update("products", {
                ...product,
                quantity: newQuantity,
                warehouse: newWarehouse
            });

            await DB.add("movements", {
                productId,
                productName: product.name,
                code: product.code,
                type,
                quantity,
                warehouse: sourceWarehouse,
                destinationWarehouse:
                    Number(form.get("destinationWarehouse") || 0),
                reference: form.get("reference"),
                notes: form.get("notes"),
                date: new Date().toISOString()
            });

            closeModal();

            toast("تم تسجيل الحركة وتحديث المخزون");

            renderPage();
        };
}
/* ========================================
   WAREHOUSES
======================================== */

async function renderWarehouses() {

    const warehouses = filterData(await DB.getAll("warehouses"));
    const products = await DB.getAll("products");

    content.innerHTML = `

        <div class="section-heading">

            <div>
                <h3>المخازن</h3>
                <p>إدارة أماكن التخزين والطاقة الاستيعابية</p>
            </div>

            <button class="btn btn-primary"
                onclick="openWarehouseModal()">
                + إضافة مخزن
            </button>

        </div>

        <div class="warehouse-grid">

            ${warehouses.map(w => {

                const stock = products.filter(
                    p => p.warehouse === w.id
                );

                const quantity = stock.reduce(
                    (sum, p) => sum + p.quantity, 0
                );

                const capacity = Number(w.capacity || 1);

                const percent = Math.min(
                    100,
                    (quantity / capacity) * 100
                );

                return `

                    <div class="warehouse-card">

                        <div class="warehouse-visual">
                            ◫
                        </div>

                        <h3>${escapeHTML(w.name)}</h3>

                        <p style="color:var(--muted);font-size:11px">
                            ${escapeHTML(w.code)}
                        </p>

                        <div style="margin-top:15px">

                            <div style="
                                display:flex;
                                justify-content:space-between;
                                font-size:12px
                            ">
                                <span>السعة</span>
                                <strong>${percent.toFixed(1)}%</strong>
                            </div>

                            <div class="progress">
                                <div class="progress-bar"
                                    style="width:${percent}%"></div>
                            </div>

                        </div>

                        <div style="margin-top:15px;color:var(--muted);font-size:12px">
                            عدد الأصناف: ${stock.length}
                        </div>

                        <div style="margin-top:5px;color:var(--muted);font-size:12px">
                            إجمالي الكميات: ${number(quantity)}
                        </div>

                        <div style="margin-top:5px;color:var(--muted);font-size:12px">
                            الموقع: ${escapeHTML(w.location || "غير محدد")}
                        </div>

                        <div class="action-group" style="margin-top:15px">

                            <button class="btn btn-secondary btn-sm"
                                onclick="editWarehouse(${w.id})">
                                تعديل
                            </button>

                            <button class="btn btn-danger btn-sm"
                                onclick="deleteWarehouse(${w.id})">
                                حذف
                            </button>

                        </div>

                    </div>
                `;

            }).join("")}

        </div>
    `;
}

async function openWarehouseModal(warehouse = null) {

    openModal(
        warehouse ? "تعديل المخزن" : "إضافة مخزن",

        `
        <form id="warehouseForm">

            <div class="form-grid">

                <div class="form-group">
                    <label>اسم المخزن</label>
                    <input name="name" required
                        value="${escapeHTML(warehouse?.name || "")}">
                </div>

                <div class="form-group">
                    <label>كود المخزن</label>
                    <input name="code" required
                        value="${escapeHTML(warehouse?.code || "")}">
                </div>

                <div class="form-group">
                    <label>الموقع</label>
                    <input name="location"
                        value="${escapeHTML(warehouse?.location || "")}">
                </div>

                <div class="form-group">
                    <label>السعة</label>
                    <input name="capacity" type="number" min="1"
                        value="${warehouse?.capacity || 1000}">
                </div>

                <div class="form-group">
                    <label>نوع المخزن</label>
                    <select name="type">
                        <option value="raw">مواد خام</option>
                        <option value="materials">مستلزمات</option>
                        <option value="finished">منتج نهائي</option>
                        <option value="spare">قطع غيار</option>
                    </select>
                </div>

            </div>

            <div class="form-actions">
                <button class="btn btn-primary">حفظ</button>
                <button class="btn btn-secondary" type="button"
                    onclick="closeModal()">إلغاء</button>
            </div>

        </form>
        `
    );

    document.getElementById("warehouseForm").onsubmit =
        async event => {

            event.preventDefault();

            const form = new FormData(event.target);

            const data = {
                name: form.get("name"),
                code: form.get("code"),
                location: form.get("location"),
                capacity: Number(form.get("capacity")),
                type: form.get("type")
            };

            if (warehouse) {
                await DB.update("warehouses", {
                    ...warehouse,
                    ...data
                });
            } else {
                await DB.add("warehouses", data);
            }

            closeModal();
            toast("تم حفظ المخزن");
            renderWarehouses();
        };
}

async function editWarehouse(id) {
    openWarehouseModal(await DB.get("warehouses", id));
}

async function deleteWarehouse(id) {

    const products = await DB.getAll("products");

    if (products.some(p => p.warehouse === id)) {
        toast("لا يمكن حذف مخزن يحتوي على أصناف", "error");
        return;
    }

    if (!confirm("حذف المخزن؟")) return;

    await DB.delete("warehouses", id);

    toast("تم حذف المخزن");
    renderWarehouses();
}
/* ========================================
   SUPPLIERS
======================================== */

async function renderSuppliers() {

    const suppliers = filterData(await DB.getAll("suppliers"));

    content.innerHTML = `

        <div class="section-heading">

            <div>
                <h3>الموردين</h3>
                <p>قاعدة بيانات الموردين وشركات التوريد</p>
            </div>

            <button class="btn btn-primary"
                onclick="openSupplierModal()">
                + إضافة مورد
            </button>

        </div>

        <div class="panel">

            <div class="table-container">
                <table>

                    <thead>
                        <tr>
                            <th>اسم المورد</th>
                            <th>التصنيف</th>
                            <th>رقم الهاتف</th>
                            <th>البريد الإلكتروني</th>
                            <th>العنوان</th>
                            <th>إجراءات</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${suppliers.map(s => `
                            <tr>
                                <td>${escapeHTML(s.name)}</td>
                                <td>${escapeHTML(s.category)}</td>
                                <td>${escapeHTML(s.phone)}</td>
                                <td>${escapeHTML(s.email)}</td>
                                <td>${escapeHTML(s.address)}</td>

                                <td>
                                    <div class="action-group">

                                        <button class="btn btn-secondary btn-sm"
                                            onclick="editSupplier(${s.id})">
                                            تعديل
                                        </button>

                                        <button class="btn btn-danger btn-sm"
                                            onclick="deleteSupplier(${s.id})">
                                            حذف
                                        </button>

                                    </div>
                                </td>
                            </tr>
                        `).join("")}

                    </tbody>

                </table>
            </div>

        </div>
    `;
}

async function openSupplierModal(supplier = null) {

    openModal(
        supplier ? "تعديل المورد" : "إضافة مورد",

        `
        <form id="supplierForm">

            <div class="form-grid">

                <div class="form-group">
                    <label>اسم المورد</label>
                    <input name="name" required
                        value="${escapeHTML(supplier?.name || "")}">
                </div>

                <div class="form-group">
                    <label>التصنيف</label>
                    <input name="category"
                        value="${escapeHTML(supplier?.category || "")}">
                </div>

                <div class="form-group">
                    <label>رقم الهاتف</label>
                    <input name="phone"
                        value="${escapeHTML(supplier?.phone || "")}">
                </div>

                <div class="form-group">
                    <label>البريد الإلكتروني</label>
                    <input name="email" type="email"
                        value="${escapeHTML(supplier?.email || "")}">
                </div>

                <div class="form-group full">
                    <label>العنوان</label>
                    <textarea name="address">${escapeHTML(supplier?.address || "")}</textarea>
                </div>

            </div>

            <div class="form-actions">
                <button class="btn btn-primary">حفظ المورد</button>
                <button class="btn btn-secondary" type="button"
                    onclick="closeModal()">إلغاء</button>
            </div>

        </form>
        `
    );

    document.getElementById("supplierForm").onsubmit =
        async event => {

            event.preventDefault();

            const form = new FormData(event.target);

            const data = {
                name: form.get("name"),
                category: form.get("category"),
                phone: form.get("phone"),
                email: form.get("email"),
                address: form.get("address")
            };

            if (supplier) {
                await DB.update("suppliers", {
                    ...supplier,
                    ...data
                });
            } else {
                await DB.add("suppliers", data);
            }

            closeModal();
            toast("تم حفظ المورد");
            renderSuppliers();
        };
}

async function editSupplier(id) {
    openSupplierModal(await DB.get("suppliers", id));
}

async function deleteSupplier(id) {

    if (!confirm("حذف المورد؟")) return;

    await DB.delete("suppliers", id);

    toast("تم حذف المورد");
    renderSuppliers();
}
/* ========================================
   PRODUCTION
======================================== */

async function renderProduction() {

    const orders = filterData(await DB.getAll("production"));

    const products = await DB.getAll("products");

    content.innerHTML = `

        <div class="section-heading">

            <div>
                <h3>أوامر الإنتاج</h3>
                <p>متابعة إنتاج السيراميك وتحويله إلى مخزون نهائي</p>
            </div>

            <button class="btn btn-primary"
                onclick="openProductionModal()">
                + أمر إنتاج جديد
            </button>

        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <p>عدد أوامر الإنتاج</p>
                <h2>${orders.length}</h2>
            </div>

            <div class="stat-card">
                <p>إجمالي الإنتاج</p>
                <h2>${number(orders.reduce((s, o) => s + o.quantity, 0))}</h2>
            </div>

            <div class="stat-card">
                <p>منتجات نهائية</p>
                <h2>${products.filter(p => p.type === "finished").length}</h2>
            </div>

            <div class="stat-card">
                <p>أوامر مسجلة</p>
                <h2>${orders.length}</h2>
            </div>

        </div>

        <div class="panel">

            <div class="table-container">
                <table>

                    <thead>
                        <tr>
                            <th>رقم الأمر</th>
                            <th>المنتج</th>
                            <th>الكمية</th>
                            <th>خط الإنتاج</th>
                            <th>التاريخ</th>
                            <th>ملاحظات</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${orders
                            .sort((a,b) => new Date(b.date) - new Date(a.date))
                            .map(o => `
                                <tr>
                                    <td>#${o.id}</td>
                                    <td>${escapeHTML(o.productName)}</td>
                                    <td>${number(o.quantity)}</td>
                                    <td>${escapeHTML(o.line || "-")}</td>
                                    <td>${dateText(o.date)}</td>
                                    <td>${escapeHTML(o.notes || "-")}</td>
                                </tr>
                            `).join("")}

                    </tbody>

                </table>
            </div>

        </div>
    `;
}

async function openProductionModal() {

    const products = await DB.getAll("products");

    const finished = products.filter(p => p.type === "finished");
    const materials = products.filter(p =>
        p.type === "raw" || p.type === "material"
    );

    openModal("إنشاء أمر إنتاج", `

        <form id="productionForm">

            <div class="form-grid">

                <div class="form-group full">
                    <label>المنتج النهائي</label>

                    <select name="productId" required>
                        ${finished.map(p => `
                            <option value="${p.id}">
                                ${escapeHTML(p.name)}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group">
                    <label>الكمية المنتجة</label>
                    <input name="quantity" type="number" min="1" required>
                </div>

                <div class="form-group">
                    <label>خط الإنتاج</label>
                    <input name="line" placeholder="خط 1">
                </div>

                <div class="form-group full">
                    <label>المادة الخام المستهلكة (اختياري)</label>

                    <select name="materialId">
                        <option value="">بدون تسجيل استهلاك</option>

                        ${materials.map(p => `
                            <option value="${p.id}">
                                ${escapeHTML(p.name)}
                                - الرصيد ${number(p.quantity)}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="form-group">
                    <label>كمية الخام المستهلكة</label>
                    <input name="materialQuantity" type="number" min="0"
                        value="0">
                </div>

                <div class="form-group">
                    <label>تاريخ الإنتاج</label>
                    <input name="date" type="date"
                        value="${new Date().toISOString().slice(0,10)}">
                </div>

                <div class="form-group full">
                    <label>ملاحظات</label>
                    <textarea name="notes"></textarea>
                </div>

            </div>

            <div class="form-actions">
                <button class="btn btn-primary">تأكيد الإنتاج</button>
                <button class="btn btn-secondary" type="button"
                    onclick="closeModal()">إلغاء</button>
            </div>

        </form>
    `);

    document.getElementById("productionForm").onsubmit =
        async event => {

            event.preventDefault();

            const form = new FormData(event.target);

            const productId = Number(form.get("productId"));
            const quantity = Number(form.get("quantity"));

            const finishedProduct = await DB.get("products", productId);

            if (!finishedProduct || quantity <= 0) {
                toast("البيانات غير صحيحة", "error");
                return;
            }

            const materialId = Number(form.get("materialId") || 0);
            const materialQuantity =
                Number(form.get("materialQuantity") || 0);

            let material = null;

            if (materialId && materialQuantity > 0) {

                material = await DB.get("products", materialId);

                if (!material || material.quantity < materialQuantity) {
                    toast("رصيد المادة الخام غير كافٍ", "error");
                    return;
                }

                await DB.update("products", {
                    ...material,
                    quantity: material.quantity - materialQuantity
                });

                await DB.add("movements", {
                    productId: material.id,
                    productName: material.name,
                    code: material.code,
                    type: "OUT",
                    quantity: materialQuantity,
                    notes: "استهلاك أمر إنتاج",
                    date: new Date().toISOString()
                });
            }

            await DB.update("products", {
                ...finishedProduct,
                quantity: finishedProduct.quantity + quantity
            });

            const productionOrder = await DB.add("production", {

                productId,
                productName: finishedProduct.name,
                quantity,
                line: form.get("line"),
                materialId,
                materialName: material?.name || "",
                materialQuantity,
                date: new Date().toISOString(),
                notes: form.get("notes")
            });

            await DB.add("movements", {
                productId,
                productName: finishedProduct.name,
                code: finishedProduct.code,
                type: "PROD_IN",
                quantity,
                notes: `أمر إنتاج #${productionOrder}`,
                date: new Date().toISOString()
            });

            closeModal();
            toast("تم تسجيل الإنتاج وتحديث المخزون");
            renderProduction();
        };
}
/* ========================================
   REPORTS
======================================== */

async function renderReports() {

    const products = await DB.getAll("products");
    const movements = await DB.getAll("movements");
    const warehouses = await DB.getAll("warehouses");
    const suppliers = await DB.getAll("suppliers");

    const inventoryValue = products.reduce(
        (sum, p) => sum + p.quantity * p.cost, 0
    );

    const lowProducts = products.filter(
        p => p.quantity <= p.min
    );

    const rawProducts = products.filter(
        p => p.type === "raw"
    );

    const finishedProducts = products.filter(
        p => p.type === "finished"
    );

    content.innerHTML = `

        <div class="section-heading">
            <div>
                <h3>تقارير المخزون</h3>
                <p>ملخص تحليلي لأداء المخازن</p>
            </div>

            <button class="btn btn-primary"
                onclick="exportReport()">
                تنزيل تقرير CSV
            </button>
        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <p>قيمة المخزون</p>
                <h2>${money(inventoryValue)}</h2>
            </div>

            <div class="stat-card">
                <p>عدد الموردين</p>
                <h2>${number(suppliers.length)}</h2>
            </div>

            <div class="stat-card">
                <p>مواد خام</p>
                <h2>${number(rawProducts.length)}</h2>
            </div>

            <div class="stat-card">
                <p>منتجات نهائية</p>
                <h2>${number(finishedProducts.length)}</h2>
            </div>

        </div>

        <div class="dashboard-grid">

            <div class="panel">

                <div class="section-heading">
                    <h3>قيمة المخزون حسب الصنف</h3>
                </div>

                <div class="table-container">
                    <table>

                        <thead>
                            <tr>
                                <th>الصنف</th>
                                <th>الكمية</th>
                                <th>تكلفة الوحدة</th>
                                <th>القيمة</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${products.map(p => `
                                <tr>
                                    <td>${escapeHTML(p.name)}</td>
                                    <td>${number(p.quantity)}</td>
                                    <td>${money(p.cost)}</td>
                                    <td>${money(p.quantity * p.cost)}</td>
                                </tr>
                            `).join("")}
                        </tbody>

                    </table>
                </div>

            </div>

            <div class="panel">

                <div class="section-heading">
                    <h3>الأصناف منخفضة المخزون</h3>
                </div>

                ${lowStockList(products)}

                <div class="section-heading">
                    <h3>المخازن المسجلة</h3>
                </div>

                ${warehouses.map(w => `
                    <div style="
                        padding:10px;
                        border-bottom:1px solid var(--border);
                        font-size:12px
                    ">
                        ${escapeHTML(w.name)}
                    </div>
                `).join("")}

            </div>

        </div>

        <div class="panel" style="margin-top:18px">

            <div class="section-heading">
                <h3>ملخص الحركات</h3>
            </div>

            <div class="stats-grid">

                <div class="stat-card">
                    <p>حركات وارد</p>
                    <h2>${movements.filter(m => m.type === "IN").length}</h2>
                </div>

                <div class="stat-card">
                    <p>حركات صرف</p>
                    <h2>${movements.filter(m => m.type === "OUT").length}</h2>
                </div>

                <div class="stat-card">
                    <p>حركات إنتاج</p>
                    <h2>${movements.filter(m => m.type === "PROD_IN").length}</h2>
                </div>

                <div class="stat-card">
                    <p>تحويلات</p>
                    <h2>${movements.filter(m => m.type === "TRANSFER").length}</h2>
                </div>

            </div>

        </div>
    `;
}

/* ========================================
   3D WAREHOUSE PAGE
======================================== */

function render3D() {

    content.innerHTML = `

        <div class="section-heading">

            <div>
                <h3>التصميم ثلاثي الأبعاد للمخزن</h3>
                <p>استكشف المخزن من زوايا مختلفة</p>
            </div>

        </div>

        <div class="panel">

            <div class="scene-controls">

                <button class="btn btn-secondary"
                    onclick="warehouseCameraView('default')">
                    منظور عادي
                </button>

                <button class="btn btn-secondary"
                    onclick="warehouseCameraView('top')">
                    من أعلى
                </button>

                <button class="btn btn-secondary"
                    onclick="warehouseCameraView('front')">
                    من الأمام
                </button>

            </div>

            <div id="warehouse3D"></div>

            <div style="
                margin-top:15px;
                color:var(--muted);
                font-size:12px
            ">
                استخدم الماوس لتدوير المخزن، وعجلة الماوس للتقريب والإبعاد.
            </div>

        </div>

    `;

    setTimeout(() => {

        const container = document.getElementById("warehouse3D");

        if (container) {
            initWarehouse3D(container);
        }

    }, 100);
}

/* ========================================
   EXPORT CSV
======================================== */

function downloadCSV(filename, rows) {

    if (!rows.length) {
        toast("لا توجد بيانات للتصدير", "error");
        return;
    }

    const csv = rows.map(row =>
        row.map(value =>
            `"${String(value ?? "").replaceAll('"', '""')}"`
        ).join(",")
    ).join("\n");

    const BOM = "\uFEFF";

    const blob = new Blob(
        [BOM + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    link.click();

    URL.revokeObjectURL(url);
}

async function exportProducts() {

    const products = await DB.getAll("products");

    downloadCSV("products.csv", [

        [
            "Code",
            "Name",
            "Category",
            "Type",
            "Unit",
            "Quantity",
            "Minimum",
            "Cost",
            "Value",
            "Warehouse"
        ],

        ...products.map(p => [
            p.code,
            p.name,
            p.category,
            p.type,
            p.unit,
            p.quantity,
            p.min,
            p.cost,
            p.quantity * p.cost,
            p.warehouse
        ])
    ]);
}

async function exportReport() {

    const products = await DB.getAll("products");

    downloadCSV("inventory-report.csv", [

        [
            "Code",
            "Product",
            "Category",
            "Quantity",
            "Unit",
            "Unit Cost",
            "Total Value",
            "Status"
        ],

        ...products.map(p => [
            p.code,
            p.name,
            p.category,
            p.quantity,
            p.unit,
            p.cost,
            p.quantity * p.cost,
            p.quantity <= p.min ? "LOW" : "AVAILABLE"
        ])
    ]);

    toast("تم تصدير التقرير");
}

/* ========================================
   NAVIGATION HELPER
======================================== */

function navigate(page) {

    currentPage = page;

    document.querySelectorAll(".nav-item")
        .forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.page === page
            );
        });

    const title = pageTitles[page];

    if (title) {
        document.getElementById("pageTitle").textContent = title[0];
        document.getElementById("pageSubtitle").textContent = title[1];
    }

    renderPage();
}

/* ========================================
   START APPLICATION
======================================== */

async function startApp() {

    try {

        await DB.init();

        await renderDashboard();

        toast("تم تشغيل نظام Ceramic ERP بنجاح");

    } catch (error) {

        console.error(error);

        content.innerHTML = `
            <div class="panel">
                <h3>حدث خطأ في تشغيل قاعدة البيانات</h3>
                <p style="color:var(--muted)">
                    تأكد أنك تستخدم Live Server أو localhost.
                </p>
            </div>
        `;
    }
}

startApp();