/* ===============================
   CERAMIC ERP DATABASE
   IndexedDB
================================ */

const DB_NAME = "CeramicERP";
const DB_VERSION = 1;

const STORES = [
    "products",
    "warehouses",
    "suppliers",
    "movements",
    "production",
    "stocktaking"
];

let database;

const DB = {

    async init() {
        return new Promise((resolve, reject) => {

            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                STORES.forEach(store => {
                    if (!db.objectStoreNames.contains(store)) {
                        db.createObjectStore(store, {
                            keyPath: "id",
                            autoIncrement: true
                        });
                    }
                });
            };

            request.onsuccess = async (event) => {
                database = event.target.result;

                await this.seed();

                resolve(database);
            };

            request.onerror = () => reject(request.error);
        });
    },

    getStore(name, mode = "readonly") {
        return database
            .transaction(name, mode)
            .objectStore(name);
    },

    getAll(name) {
        return new Promise((resolve, reject) => {
            const request = this.getStore(name).getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    get(name, id) {
        return new Promise((resolve, reject) => {
            const request = this.getStore(name).get(Number(id));

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    add(name, data) {
        return new Promise((resolve, reject) => {
            const request = this.getStore(name, "readwrite").add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    update(name, data) {
        return new Promise((resolve, reject) => {
            const request = this.getStore(name, "readwrite").put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    delete(name, id) {
        return new Promise((resolve, reject) => {
            const request = this.getStore(name, "readwrite")
                .delete(Number(id));

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    },

    async seed() {

        const products = await this.getAll("products");
        const warehouses = await this.getAll("warehouses");
        const suppliers = await this.getAll("suppliers");

        if (products.length === 0) {

            const sampleProducts = [
                {
                    code: "RM-001",
                    name: "فلدسبار",
                    category: "مواد خام",
                    unit: "طن",
                    quantity: 85,
                    min: 20,
                    max: 150,
                    cost: 3200,
                    warehouse: 1,
                    type: "raw"
                },
                {
                    code: "RM-002",
                    name: "طين أبيض",
                    category: "مواد خام",
                    unit: "طن",
                    quantity: 120,
                    min: 30,
                    max: 200,
                    cost: 1800,
                    warehouse: 1,
                    type: "raw"
                },
                {
                    code: "RM-003",
                    name: "سيليكا",
                    category: "مواد خام",
                    unit: "طن",
                    quantity: 55,
                    min: 15,
                    max: 100,
                    cost: 2500,
                    warehouse: 1,
                    type: "raw"
                },
                {
                    code: "GL-001",
                    name: "جليز أبيض",
                    category: "مستلزمات إنتاج",
                    unit: "كجم",
                    quantity: 2400,
                    min: 500,
                    max: 5000,
                    cost: 45,
                    warehouse: 2,
                    type: "material"
                },
                {
                    code: "PK-001",
                    name: "كرتون 60×60",
                    category: "تعبئة وتغليف",
                    unit: "قطعة",
                    quantity: 850,
                    min: 1000,
                    max: 5000,
                    cost: 12,
                    warehouse: 2,
                    type: "material"
                },
                {
                    code: "FG-001",
                    name: "سيراميك موديل Royal",
                    category: "منتج نهائي",
                    unit: "كرتونة",
                    quantity: 1800,
                    min: 300,
                    max: 3000,
                    cost: 95,
                    warehouse: 3,
                    type: "finished",
                    size: "60×60",
                    color: "بيج",
                    quality: "أول",
                    metersPerBox: 1.44
                },
                {
                    code: "FG-002",
                    name: "سيراميك موديل Stone",
                    category: "منتج نهائي",
                    unit: "كرتونة",
                    quantity: 950,
                    min: 200,
                    max: 2000,
                    cost: 110,
                    warehouse: 3,
                    type: "finished",
                    size: "60×120",
                    color: "رمادي",
                    quality: "أول",
                    metersPerBox: 1.44
                },
                {
                    code: "FG-003",
                    name: "سيراميك موديل Classic",
                    category: "منتج نهائي",
                    unit: "كرتونة",
                    quantity: 120,
                    min: 250,
                    max: 1500,
                    cost: 78,
                    warehouse: 3,
                    type: "finished",
                    size: "30×60",
                    color: "أبيض",
                    quality: "ثاني",
                    metersPerBox: 1.08
                }
            ];

            for (const product of sampleProducts) {
                await this.add("products", product);
            }
        }

        if (warehouses.length === 0) {

            const sampleWarehouses = [
                {
                    name: "مخزن المواد الخام",
                    code: "WH-01",
                    location: "المنطقة الصناعية - A",
                    capacity: 1000,
                    type: "raw"
                },
                {
                    name: "مخزن مستلزمات الإنتاج",
                    code: "WH-02",
                    location: "المنطقة الصناعية - B",
                    capacity: 5000,
                    type: "materials"
                },
                {
                    name: "مخزن المنتج النهائي",
                    code: "WH-03",
                    location: "المنطقة الصناعية - C",
                    capacity: 10000,
                    type: "finished"
                }
            ];

            for (const item of sampleWarehouses) {
                await this.add("warehouses", item);
            }
        }

        if (suppliers.length === 0) {

            const sampleSuppliers = [
                {
                    name: "شركة النيل للمواد الخام",
                    phone: "01000000001",
                    email: "supplier1@example.com",
                    address: "القاهرة",
                    category: "مواد خام"
                },
                {
                    name: "شركة مصر للتوريدات",
                    phone: "01000000002",
                    email: "supplier2@example.com",
                    address: "الإسكندرية",
                    category: "مستلزمات إنتاج"
                },
                {
                    name: "الشركة المتحدة للتغليف",
                    phone: "01000000003",
                    email: "supplier3@example.com",
                    address: "طنطا",
                    category: "تغليف"
                }
            ];

            for (const supplier of sampleSuppliers) {
                await this.add("suppliers", supplier);
            }
        }
    }
};