import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { heatColor, propertyKind } from './layers.js';
import {
	GROUND_TOP,
	createCityBuildings,
	createGround,
	createListingModel,
	createRoads,
	createSlab,
	createTrees,
	paintGround
} from './meshes.js';
import { CLAY, KIND, SCENE } from './palette.js';

const CLICK_SLOP = 5;
const RISE = 1.6;
const MAX_LISTINGS = 300;

export function createWorldScene(container, handlers) {
	const renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	container.appendChild(renderer.domElement);
	renderer.domElement.style.display = 'block';
	renderer.domElement.style.touchAction = 'none';

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(SCENE.background);
	const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, -2000, 4000);
	const hemisphere = new THREE.HemisphereLight(SCENE.sky, SCENE.slab, 1.25);
	const sun = new THREE.DirectionalLight(SCENE.sun, 2.4);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.bias = -0.0008;
	scene.add(hemisphere, sun, sun.target);

	const controls = new OrbitControls(camera, renderer.domElement);
	controls.enableDamping = true;
	controls.screenSpacePanning = false;
	controls.minPolarAngle = 0.45;
	controls.maxPolarAngle = 1.2;
	controls.minZoom = 0.6;
	controls.maxZoom = 10;

	const ring = new THREE.Mesh(
		new THREE.RingGeometry(4.6, 5.6, 40).rotateX(-Math.PI / 2),
		new THREE.MeshBasicMaterial({ color: SCENE.glow, transparent: true, opacity: 0.95 })
	);
	ring.visible = false;
	scene.add(ring);

	const raycaster = new THREE.Raycaster();
	const pointer = new THREE.Vector2();
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	let content = new THREE.Group();
	scene.add(content);
	let ground = null;
	let trees = null;
	let entries = [];
	let layers = { types: true, biomes: true, heat: false, portfolio: true };
	let owned = new Set();
	let selected = null;
	let hovered = null;
	let frameId = 0;
	let halfUnits = 100;
	let disposed = false;
	let lastLabel = null;
	let focusGoal = null;

	function fit() {
		const width = container.clientWidth || 1;
		const height = container.clientHeight || 1;
		renderer.setSize(width, height, false);
		renderer.domElement.style.width = '100%';
		renderer.domElement.style.height = '100%';
		const aspect = width / height;
		const viewHeight = Math.max(halfUnits * 1.55, (halfUnits * 2.9) / aspect);
		camera.left = (-viewHeight * aspect) / 2;
		camera.right = (viewHeight * aspect) / 2;
		camera.top = viewHeight / 2;
		camera.bottom = -viewHeight / 2;
		camera.updateProjectionMatrix();
	}

	function aimCamera() {
		const distance = halfUnits * 1.6;
		camera.position.set(distance, distance * 0.85, distance);
		camera.zoom = 1;
		camera.updateProjectionMatrix();
		controls.target.set(0, 0, 0);
		controls.update();
		sun.position.set(halfUnits * 0.9, halfUnits * 1.4, halfUnits * 0.5);
		sun.target.position.set(0, 0, 0);
		const reach = halfUnits * 1.5;
		Object.assign(sun.shadow.camera, {
			left: -reach,
			right: reach,
			top: reach,
			bottom: -reach,
			near: 1,
			far: halfUnits * 5
		});
		sun.shadow.camera.updateProjectionMatrix();
	}

	function clear() {
		scene.remove(content);
		content.traverse((object) => {
			object.geometry?.dispose();
			const materials = Array.isArray(object.material) ? object.material : [object.material];
			materials.forEach((m) => m?.dispose());
		});
		content = new THREE.Group();
		scene.add(content);
		entries = [];
		selected = null;
		hovered = null;
		ring.visible = false;
	}

	function build({ frame, world, biomeGrid, listings, ownedIds }) {
		clear();
		halfUnits = frame.spanUnits / 2;
		owned = ownedIds;
		const placed = [];
		for (let index = 0; index < listings.length && placed.length < MAX_LISTINGS; index++) {
			const listing = listings[index];
			if (typeof listing.lat !== 'number' || typeof listing.lon !== 'number') continue;
			const spot = frame.toLocal(listing.lat, listing.lon);
			if (Math.abs(spot.x) > halfUnits * 0.98 || Math.abs(spot.z) > halfUnits * 0.98) continue;
			placed.push({ index, listing, spot });
		}
		const spots = placed.map((p) => p.spot);
		const gridInfo = { grid: biomeGrid.grid, size: biomeGrid.size, halfUnits };
		ground = createGround(gridInfo);
		trees = createTrees(gridInfo, spots);
		content.add(createSlab(halfUnits), ground, trees, createRoads(world.roads, halfUnits));
		const city = createCityBuildings(world.buildings, spots, halfUnits);
		if (city) content.add(city);
		for (const { index, listing, spot } of placed) {
			const kind = propertyKind(listing.propertyType);
			const model = createListingModel(listing, kind, spot);
			model.group.traverse((o) => {
				o.userData.listingIndex = index;
			});
			const gold = new THREE.Mesh(
				new THREE.RingGeometry(2.1, 2.5, 32).rotateX(-Math.PI / 2),
				new THREE.MeshBasicMaterial({ color: SCENE.glow })
			);
			gold.position.y = 0.04;
			gold.visible = false;
			model.group.add(gold);
			entries.push({ index, listing, model, gold, lift: 0 });
			content.add(model.group);
		}
		fit();
		aimCamera();
		applyLayers(layers, owned);
	}

	function applyLayers(next, nextOwned = owned) {
		layers = next;
		owned = nextOwned;
		if (ground) paintGround(ground, layers.biomes);
		if (trees) trees.visible = layers.biomes;
		for (const entry of entries) {
			const kind = KIND[entry.model.kind];
			let body = layers.types ? kind.body : CLAY.building;
			let roof = layers.types ? kind.roof : CLAY.roof;
			if (layers.heat) {
				const heat = heatColor(entry.listing);
				body = heat ?? SCENE.neutral;
				roof = new THREE.Color(body).multiplyScalar(0.78).getStyle();
			}
			entry.model.body.color.set(body);
			entry.model.roof.color.set(roof);
			const isOwned = layers.portfolio && owned.has(entry.listing.id);
			entry.model.flag.visible = isOwned;
			entry.gold.visible = isOwned;
		}
	}

	function entryAt(clientX, clientY) {
		const rect = renderer.domElement.getBoundingClientRect();
		pointer.set(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		raycaster.setFromCamera(pointer, camera);
		const hits = raycaster.intersectObjects(
			entries.map((e) => e.model.group),
			true
		);
		const index = hits[0]?.object.userData.listingIndex;
		return index === undefined ? null : index;
	}

	function select(index) {
		selected = index;
		const entry = entries.find((e) => e.index === index);
		ring.visible = !!entry;
		if (entry) {
			ring.position.set(
				entry.model.group.position.x,
				GROUND_TOP + 0.06,
				entry.model.group.position.z
			);
		}
		if (!entry) handlers.onlabel?.(null);
		focusGoal = entry
			? new THREE.Vector3(entry.model.group.position.x, 0, entry.model.group.position.z)
			: null;
	}

	function labelPoint() {
		const entry = entries.find((e) => e.index === selected);
		if (!entry) return null;
		const point = new THREE.Vector3(
			entry.model.group.position.x,
			entry.model.group.position.y + entry.model.topHeight + RISE + 0.6,
			entry.model.group.position.z
		).project(camera);
		const rect = renderer.domElement.getBoundingClientRect();
		return {
			x: ((point.x + 1) / 2) * rect.width,
			y: ((1 - point.y) / 2) * rect.height
		};
	}

	let downAt = null;
	const onDown = (event) => {
		downAt = { x: event.clientX, y: event.clientY };
		focusGoal = null;
	};
	const onUp = (event) => {
		if (!downAt) return;
		const moved = Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y);
		downAt = null;
		if (moved > CLICK_SLOP) return;
		handlers.onpick?.(entryAt(event.clientX, event.clientY));
	};
	const onMove = (event) => {
		if (event.buttons) return;
		const next = entryAt(event.clientX, event.clientY);
		if (next === hovered) return;
		hovered = next;
		renderer.domElement.style.cursor = next === null ? '' : 'pointer';
		handlers.onhover?.(next);
	};
	renderer.domElement.addEventListener('pointerdown', onDown);
	renderer.domElement.addEventListener('pointerup', onUp);
	renderer.domElement.addEventListener('pointermove', onMove);

	const resizer = new ResizeObserver(fit);
	resizer.observe(container);

	const clock = new THREE.Clock();
	function frame() {
		if (disposed) return;
		frameId = requestAnimationFrame(frame);
		const time = clock.getElapsedTime();
		for (const entry of entries) {
			const wanted = entry.index === selected ? RISE : entry.index === hovered ? RISE * 0.4 : 0;
			entry.lift += (wanted - entry.lift) * (reducedMotion ? 1 : 0.18);
			entry.model.group.position.y = GROUND_TOP + entry.lift;
		}
		if (ring.visible && !reducedMotion) ring.scale.setScalar(1 + Math.sin(time * 3) * 0.06);
		if (focusGoal) {
			const step = focusGoal
				.clone()
				.sub(controls.target)
				.multiplyScalar(reducedMotion ? 1 : 0.12);
			controls.target.add(step);
			camera.position.add(step);
			if (step.lengthSq() < 0.0001) focusGoal = null;
		}
		controls.update();
		renderer.render(scene, camera);
		const label = labelPoint();
		const changed =
			(label === null) !== (lastLabel === null) ||
			(label &&
				lastLabel &&
				(Math.abs(label.x - lastLabel.x) > 0.5 || Math.abs(label.y - lastLabel.y) > 0.5));
		if (changed) {
			lastLabel = label;
			handlers.onlabel?.(label);
		}
	}
	fit();
	frameId = requestAnimationFrame(frame);

	return {
		snapshot() {
			controls.update();
			renderer.render(scene, camera);
			return new Promise((resolve) => renderer.domElement.toBlob(resolve, 'image/png'));
		},
		build,
		applyLayers,
		select,
		dispose() {
			disposed = true;
			cancelAnimationFrame(frameId);
			resizer.disconnect();
			renderer.domElement.removeEventListener('pointerdown', onDown);
			renderer.domElement.removeEventListener('pointerup', onUp);
			renderer.domElement.removeEventListener('pointermove', onMove);
			controls.dispose();
			clear();
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
