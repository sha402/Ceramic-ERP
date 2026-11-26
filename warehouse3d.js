/* ===============================
   3D WAREHOUSE
================================ */

let scene3D;
let camera3D;
let renderer3D;
let warehouseAnimation;
let warehouseGroup;

function initWarehouse3D(container) {

    if (warehouseAnimation) {
        cancelAnimationFrame(warehouseAnimation);
    }

    if (renderer3D) {
        renderer3D.dispose();
        renderer3D = null;
    }

    container.innerHTML = "";

    if (!window.THREE) {
        container.innerHTML = `
            <div class="empty-state">
                مكتبة Three.js غير متاحة
            </div>
        `;
        return;
    }

    // باقي الكود كما هو

    scene3D = new THREE.Scene();
    scene3D.background = new THREE.Color("#08111e");

    scene3D.fog = new THREE.Fog("#08111e", 20, 65);

    camera3D = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );

    camera3D.position.set(12, 11, 16);
    camera3D.lookAt(0, 2, 0);

    renderer3D = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
    });

    renderer3D.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer3D.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer3D.shadowMap.enabled = true;
    renderer3D.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer3D.domElement);

    warehouseGroup = new THREE.Group();

    scene3D.add(warehouseGroup);

    /* Lighting */

    const ambient = new THREE.AmbientLight("#ffffff", 1.1);
    scene3D.add(ambient);

    const light = new THREE.DirectionalLight("#fff1d0", 2);
    light.position.set(10, 20, 10);
    light.castShadow = true;

    scene3D.add(light);

    const blueLight = new THREE.PointLight("#4c8dff", 25, 35);
    blueLight.position.set(-10, 5, -8);

    scene3D.add(blueLight);

    /* Floor */

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(35, 35),
        new THREE.MeshStandardMaterial({
            color: "#162337",
            roughness: .85
        })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -.1;
    floor.receiveShadow = true;

    warehouseGroup.add(floor);

    /* Grid */

    const grid = new THREE.GridHelper(35, 35, "#45546a", "#253349");

    grid.position.y = 0.01;

    warehouseGroup.add(grid);

    /* Warehouse racks */

    for (let row = 0; row < 4; row++) {

        const rackZ = row * 5 - 8;

        createRack(-8, rackZ);
        createRack(-3, rackZ);
        createRack(2, rackZ);
        createRack(7, rackZ);
    }

    /* Central path */

    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(4, 35),
        new THREE.MeshStandardMaterial({
            color: "#24344b",
            roughness: 1
        })
    );

    path.rotation.x = -Math.PI / 2;
    path.position.set(4.5, .02, 0);

    warehouseGroup.add(path);

    /* Labels */

    createLabel("مخزن السيراميك", 0, 8, -12);
    createLabel("منطقة التخزين A", -9, 5, 12);
    createLabel("منطقة التخزين B", 7, 5, 12);

    /* Mouse interaction */

    let dragging = false;
    let previousX = 0;
    let previousY = 0;

    renderer3D.domElement.addEventListener("mousedown", e => {
        dragging = true;
        previousX = e.clientX;
        previousY = e.clientY;
    });

    window.addEventListener("mouseup", () => {
        dragging = false;
    });

    renderer3D.domElement.addEventListener("mousemove", e => {

        if (!dragging) return;

        const deltaX = e.clientX - previousX;
        const deltaY = e.clientY - previousY;

        warehouseGroup.rotation.y += deltaX * .005;
        warehouseGroup.rotation.x += deltaY * .003;

        previousX = e.clientX;
        previousY = e.clientY;
    });

    /* Zoom */

    renderer3D.domElement.addEventListener("wheel", e => {
        camera3D.position.multiplyScalar(
            e.deltaY > 0 ? 1.08 : .92
        );

        camera3D.position.clampLength(8, 35);
    });

    /* Animation */

    function animate() {

        warehouseAnimation = requestAnimationFrame(animate);

        renderer3D.render(scene3D, camera3D);
    }

    animate();

    /* Resize */

    const resizeObserver = new ResizeObserver(() => {

        if (!container.clientWidth) return;

        camera3D.aspect =
            container.clientWidth / container.clientHeight;

        camera3D.updateProjectionMatrix();

        renderer3D.setSize(
            container.clientWidth,
            container.clientHeight
        );
    });

    resizeObserver.observe(container);
}

/* Create rack */

function createRack(x, z) {

    const rack = new THREE.Group();

    rack.position.set(x, 0, z);

    const steelMaterial = new THREE.MeshStandardMaterial({
        color: "#62758c",
        metalness: .7,
        roughness: .35
    });

    const shelfMaterial = new THREE.MeshStandardMaterial({
        color: "#263a53",
        metalness: .3,
        roughness: .6
    });

    /* Vertical posts */

    const postPositions = [
        [-1, 0, -1],
        [1, 0, -1],
        [-1, 0, 1],
        [1, 0, 1]
    ];

    postPositions.forEach(position => {

        const post = new THREE.Mesh(
            new THREE.BoxGeometry(.12, 4, .12),
            steelMaterial
        );

        post.position.set(
            position[0],
            2,
            position[2]
        );

        post.castShadow = true;

        rack.add(post);
    });

    /* Levels */

    for (let level = 0; level < 4; level++) {

        const y = .7 + level * 1;

        const shelf = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, .12, 2.2),
            shelfMaterial
        );

        shelf.position.y = y;
        shelf.castShadow = true;

        rack.add(shelf);

        /* Ceramic boxes */

        for (let box = 0; box < 3; box++) {

            const material = new THREE.MeshStandardMaterial({
                color: [
                    "#d5c7a6",
                    "#aab5c4",
                    "#b99a73",
                    "#d9d9d9"
                ][Math.floor(Math.random() * 4)]
            });

            const carton = new THREE.Mesh(
                new THREE.BoxGeometry(.55, .35, .55),
                material
            );

            carton.position.set(
                -.65 + box * .65,
                y + .3,
                0
            );

            carton.castShadow = true;

            rack.add(carton);
        }
    }

    warehouseGroup.add(rack);
}

/* Labels */

function createLabel(text, x, y, z) {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#d7ad62";
    ctx.font = "bold 45px Arial";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, 75);

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(4, 1),
        material
    );

    mesh.position.set(x, y, z);

    warehouseGroup.add(mesh);
}

/* Camera positions */

function warehouseCameraView(view) {

    if (!camera3D) return;

    switch (view) {

        case "top":
            camera3D.position.set(0, 25, .1);
            camera3D.lookAt(0, 0, 0);
            break;

        case "front":
            camera3D.position.set(0, 7, 25);
            camera3D.lookAt(0, 2, 0);
            break;

        default:
            camera3D.position.set(12, 11, 16);
            camera3D.lookAt(0, 2, 0);
    }
}