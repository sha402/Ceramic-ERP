/* ===============================
   CERAMIC ERP CHARTS
================================ */

let inventoryChart;
let categoryChart;

function createInventoryChart(canvas, movements) {

    if (inventoryChart) {
        inventoryChart.destroy();
    }

    const labels = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

    const incoming = [120, 180, 90, 220, 160, 200, 130];
    const outgoing = [80, 110, 70, 150, 130, 90, 100];

    inventoryChart = new Chart(canvas, {
        type: "line",

        data: {
            labels,

            datasets: [
                {
                    label: "الوارد",
                    data: incoming,
                    borderColor: "#35c995",
                    backgroundColor: "#35c99520",
                    fill: true,
                    tension: .4
                },
                {
                    label: "الصادر",
                    data: outgoing,
                    borderColor: "#d7ad62",
                    backgroundColor: "#d7ad6210",
                    fill: true,
                    tension: .4
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: "#a6b4c9",
                        font: {
                            family: "Cairo"
                        }
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#8c9bb3"
                    },
                    grid: {
                        color: "#ffffff08"
                    }
                },

                y: {
                    ticks: {
                        color: "#8c9bb3"
                    },
                    grid: {
                        color: "#ffffff08"
                    }
                }
            }
        }
    });
}

function createCategoryChart(canvas, products) {

    if (categoryChart) {
        categoryChart.destroy();
    }

    const categories = {};

    products.forEach(product => {
        categories[product.category] =
            (categories[product.category] || 0) + product.quantity;
    });

    categoryChart = new Chart(canvas, {

        type: "doughnut",

        data: {
            labels: Object.keys(categories),

            datasets: [{
                data: Object.values(categories),
                backgroundColor: [
                    "#d7ad62",
                    "#4c8dff",
                    "#35c995",
                    "#ff6272",
                    "#a78bfa",
                    "#f4a45d"
                ],
                borderWidth: 0
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",

            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#a6b4c9",
                        padding: 15,
                        font: {
                            family: "Cairo",
                            size: 11
                        }
                    }
                }
            }
        }
    });
}