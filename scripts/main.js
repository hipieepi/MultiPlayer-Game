// Latar belakang kosong putih polos + outline border card yang jelas di setiap tampilan (desktop dan mobile)
// Mode mobile (portrait): rotasi 90 derajat (landscape miring) dengan pemetaan koordinat sentuh

let isRotatedMode = false;
let styleInjected = false;

function ensureCardPageStyle() {
	if (styleInjected || !document.head) return;
	styleInjected = true;
	const style = document.createElement("style");
	style.textContent = `
		html, body {
			background: #ffffff !important;
			background-color: #ffffff !important;
			margin: 0 !important;
			padding: 0 !important;
			width: 100% !important;
			height: 100% !important;
			overflow: hidden !important;
		}
		canvas {
			border: 4px solid #64748b !important;
			border-radius: 20px !important;
			box-shadow: 0 12px 36px rgba(15, 23, 42, 0.2) !important;
			box-sizing: border-box !important;
		}
	`;
	document.head.appendChild(style);
}

function getBox(rotated) {
	const vw = window.innerWidth;
	const vh = window.innerHeight;
	if (rotated) {
		const h = Math.min(vw * 0.92, vh * 0.92 * (9 / 16));
		const w = h * (16 / 9);
		return { w, h, cx: vw / 2, cy: vh / 2 };
	} else {
		const h = Math.min(vh * 0.92, vw * 0.92 * (9 / 16));
		const w = h * (16 / 9);
		return { w, h, cx: vw / 2, cy: vh / 2 };
	}
}

function applyCardFrame() {
	ensureCardPageStyle();
	document.documentElement.style.setProperty("background-color", "#ffffff", "important");
	document.body.style.setProperty("background-color", "#ffffff", "important");

	const canvas = document.querySelector("canvas");
	if (!canvas) return;

	if (canvas.parentElement && canvas.parentElement !== document.body) {
		canvas.parentElement.style.setProperty("background-color", "transparent", "important");
		canvas.parentElement.style.setProperty("overflow", "visible", "important");
	}

	const isMobilePortrait = window.innerHeight > window.innerWidth;
	isRotatedMode = isMobilePortrait;

	const { w, h, cx, cy } = getBox(isMobilePortrait);

	canvas.style.setProperty("box-sizing", "border-box", "important");
	canvas.style.setProperty("position", "fixed", "important");
	canvas.style.setProperty("left", `${cx}px`, "important");
	canvas.style.setProperty("top", `${cy}px`, "important");
	canvas.style.setProperty("width", `${w}px`, "important");
	canvas.style.setProperty("height", `${h}px`, "important");
	canvas.style.setProperty("margin", "0", "important");
	canvas.style.setProperty("transform-origin", "center center", "important");
	canvas.style.setProperty(
		"transform",
		isMobilePortrait ? "translate(-50%, -50%) rotate(90deg)" : "translate(-50%, -50%)",
		"important"
	);
	canvas.style.setProperty("border", "4px solid #64748b", "important");
	canvas.style.setProperty("border-radius", "20px", "important");
	canvas.style.setProperty("box-shadow", "0 12px 36px rgba(15, 23, 42, 0.2)", "important");
}

function setupRotatedPointerMapping() {
	const types = ["pointerdown", "pointermove", "pointerup", "pointercancel"];
	for (const type of types) {
		window.addEventListener(type, e => {
			if (!isRotatedMode || e._c3Mapped) return;
			const canvas = document.querySelector("canvas");
			if (!canvas || e.target !== canvas) return;

			const rect = canvas.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;

			const gx = (e.clientY - rect.top) / rect.height;
			const gy = 1 - (e.clientX - rect.left) / rect.width;

			const mappedX = rect.left + gx * rect.width;
			const mappedY = rect.top + gy * rect.height;

			e.stopImmediatePropagation();
			if (e.cancelable) e.preventDefault();

			const cloned = new PointerEvent(e.type, {
				bubbles: e.bubbles,
				cancelable: e.cancelable,
				composed: e.composed,
				pointerId: e.pointerId,
				pointerType: e.pointerType,
				isPrimary: e.isPrimary,
				button: e.button,
				buttons: e.buttons,
				clientX: mappedX,
				clientY: mappedY,
				screenX: mappedX,
				screenY: mappedY,
				pressure: e.pressure,
				width: e.width,
				height: e.height
			});
			cloned._c3Mapped = true;
			canvas.dispatchEvent(cloned);
		}, true);
	}
}

runOnStartup(async runtime => {
	setupRotatedPointerMapping();
	runtime.addEventListener("beforeprojectstart", applyCardFrame);
	runtime.addEventListener("tick", applyCardFrame);
	window.addEventListener("resize", applyCardFrame);
});
