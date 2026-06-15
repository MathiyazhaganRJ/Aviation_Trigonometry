document.addEventListener("DOMContentLoaded", () => {
    
    // --- TAB SWITCHING LOGIC ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Helper for Exact Values (Roots)
    function formatExact(val, deg, type) {
        // The user requested to simplify back to pure decimals to avoid confusion
        if (type === 'tan' && (deg === 90 || deg === 270)) return "∞";
        if (Math.abs(val) < 0.001) return "0.000"; // Prevent -0.000
        return val.toFixed(3);
    }

    // --- MATH UNIT CIRCLE LOGIC ---
    function initMathCircle() {
        const svg = document.getElementById("unit-circle-svg");
        const mathPlane = document.getElementById("math-plane");
        const dragPoint = document.getElementById("drag-point");
        const slider = document.getElementById("angle-slider");
        
        const lineSin = document.getElementById("line-sin");
        const lineCos = document.getElementById("line-cos");
        const lineTan = document.getElementById("line-tan");
        const lineRadius = document.getElementById("line-radius");
        const lineExtension = document.getElementById("line-extension");
        const angleArc = document.querySelector("#tab-math .math-arc");
        
        const angleDisplay = document.getElementById("angle-display");
        const valRad = document.getElementById("val-rad");
        const valSin = document.getElementById("val-sin");
        const valCos = document.getElementById("val-cos");
        const valTan = document.getElementById("val-tan");
        
        let isDragging = false;
        let currentAngle = 45;
        
        slider.value = currentAngle;
        angleDisplay.value = currentAngle;
        updateFromAngle(currentAngle);
        
        slider.addEventListener("input", (e) => {
            currentAngle = parseFloat(e.target.value);
            angleDisplay.value = currentAngle;
            updateFromAngle(currentAngle);
        });
        
        angleDisplay.addEventListener("input", (e) => {
            let val = parseFloat(e.target.value);
            if (!isNaN(val)) {
                currentAngle = val % 360;
                if (currentAngle < 0) currentAngle += 360;
                slider.value = currentAngle;
                updateFromAngle(currentAngle);
            }
        });
        
        dragPoint.addEventListener("mousedown", startDrag);
        dragPoint.addEventListener("touchstart", startDrag, {passive: false});
        
        document.addEventListener("mousemove", drag);
        document.addEventListener("touchmove", drag, {passive: false});
        
        document.addEventListener("mouseup", endDrag);
        document.addEventListener("touchend", endDrag);
        
        function startDrag(e) { e.preventDefault(); isDragging = true; svg.style.cursor = 'grabbing'; }
        
        function drag(e) {
            if (!isDragging) return;
            e.preventDefault();
            
            let clientX = e.touches ? e.touches[0].clientX : e.clientX;
            let clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            const pt = svg.createSVGPoint();
            pt.x = clientX; pt.y = clientY;
            const ctm = mathPlane.getScreenCTM();
            const localPt = pt.matrixTransform(ctm.inverse());
            
            let angleRad = Math.atan2(localPt.y, localPt.x);
            if (angleRad < 0) angleRad += 2 * Math.PI;
            
            currentAngle = Math.round(angleRad * 180 / Math.PI);
            if (currentAngle === 360) currentAngle = 0;
            
            slider.value = currentAngle;
            updateFromAngle(currentAngle);
        }
        
        function endDrag() { isDragging = false; svg.style.cursor = 'default'; }
        
        function updateFromAngle(deg) {
            const rad = (deg * Math.PI) / 180;
            const cos = Math.cos(rad); const sin = Math.sin(rad); const tan = Math.tan(rad);
            
            if (document.activeElement !== angleDisplay) {
                angleDisplay.value = Math.round(deg);
            }
            
            const piFraction = deg / 180;
            if (piFraction === 0) valRad.textContent = "0";
            else if (piFraction === 1) valRad.textContent = "π";
            else if (piFraction === 2) valRad.textContent = "2π";
            else if (deg === 90) valRad.textContent = "π/2";
            else if (deg === 270) valRad.textContent = "3π/2";
            else {
                // Simplify fraction like 3/4 or 5/6
                let denom = 360; let num = deg * 2;
                let gcd = function(a, b) { return b ? gcd(b, a % b) : a; };
                let divisor = gcd(num, denom);
                num = num / divisor; denom = denom / divisor;
                valRad.textContent = (num === 1 ? "" : num) + "π/" + denom;
            }
                                 
            valSin.textContent = formatExact(sin, deg, 'sin');
            valCos.textContent = formatExact(cos, deg, 'cos');
            valTan.textContent = formatExact(tan, deg, 'tan');
            
            dragPoint.setAttribute("cx", cos); dragPoint.setAttribute("cy", sin);
            lineRadius.setAttribute("x2", cos); lineRadius.setAttribute("y2", sin);
            lineCos.setAttribute("x2", cos);
            lineSin.setAttribute("x1", cos); lineSin.setAttribute("x2", cos); lineSin.setAttribute("y2", sin);
            
            const maxDrawDist = 10;
            let visualTan = tan;
            if (visualTan > maxDrawDist) visualTan = maxDrawDist;
            if (visualTan < -maxDrawDist) visualTan = -maxDrawDist;
            
            lineTan.setAttribute("x1", 1); lineTan.setAttribute("y1", 0);
            lineTan.setAttribute("x2", 1); lineTan.setAttribute("y2", visualTan);
            
            if (deg === 90 || deg === 270) {
                lineExtension.setAttribute("opacity", "0");
            } else {
                lineExtension.setAttribute("opacity", "1");
                lineExtension.setAttribute("x1", cos); lineExtension.setAttribute("y1", sin);
                lineExtension.setAttribute("x2", 1); lineExtension.setAttribute("y2", visualTan);
            }
            
            if (deg === 0) { angleArc.setAttribute("d", ""); }
            else {
                const arcRadius = 0.25;
                if (deg === 360) {
                    angleArc.setAttribute("d", `M 0 0 L ${arcRadius} 0 A ${arcRadius} ${arcRadius} 0 1 1 ${arcRadius} -0.01 Z`);
                } else {
                    const endX = arcRadius * Math.cos(rad); const endY = arcRadius * Math.sin(rad);
                    const largeArcFlag = deg > 180 ? 1 : 0;
                    angleArc.setAttribute("d", `M 0 0 L ${arcRadius} 0 A ${arcRadius} ${arcRadius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`);
                }
            }
        }
    }
    
    // --- AVIATION PHYSICS LOGIC ---
    function initAviationPhysics() {
        const slider = document.getElementById('bank-slider');
        const planeGroup = document.getElementById('plane-group');
        const liftVert = document.getElementById('lift-vert');
        const liftVertHead = document.getElementById('lift-vert-head');
        const liftVertText = document.getElementById('lift-vert-text');
        const liftHoriz = document.getElementById('lift-horiz');
        const liftHorizHead = document.getElementById('lift-horiz-head');
        const liftHorizText = document.getElementById('lift-horiz-text');
        const bankArc = document.querySelector("#tab-aviation .plane-arc");
        const bankDisplay = document.getElementById('bank-display');
        const bankAngleText = document.getElementById('bank-angle-text');

        slider.value = 30;
        bankDisplay.value = 30;
        updateForces(30);

        slider.addEventListener('input', (e) => {
            let val = parseFloat(e.target.value);
            bankDisplay.value = val;
            updateForces(val);
        });
        
        bankDisplay.addEventListener('input', (e) => {
            let val = parseFloat(e.target.value);
            if (!isNaN(val)) {
                if (val > 60) val = 60;
                if (val < -60) val = -60;
                slider.value = val;
                updateForces(val);
            }
        });

        function updateForces(angle) {
            if (document.activeElement !== bankDisplay) {
                bankDisplay.value = Math.round(angle);
            }
            planeGroup.setAttribute('transform', `rotate(${angle})`);
            
            let rad = angle * Math.PI / 180;
            const L = 1.6;
            
            let liftX = L * Math.sin(rad);
            let liftY = -L * Math.cos(rad);
            
            liftVert.setAttribute('y2', liftY);
            liftVertHead.setAttribute('points', `-0.06,${liftY + 0.1} 0.06,${liftY + 0.1} 0,${liftY}`);
            liftVertText.setAttribute('y', liftY / 2);
            
            liftHoriz.setAttribute('x1', 0);
            liftHoriz.setAttribute('y1', liftY);
            liftHoriz.setAttribute('x2', liftX);
            liftHoriz.setAttribute('y2', liftY);
            
            if (liftX > 0.05) {
                liftHorizHead.setAttribute('points', `${liftX - 0.1},${liftY - 0.06} ${liftX - 0.1},${liftY + 0.06} ${liftX},${liftY}`);
                liftHorizText.textContent = "L·sin(ϕ)";
                liftHorizText.setAttribute('x', liftX / 2);
                liftHorizText.setAttribute('y', liftY - 0.1);
                liftHorizHead.style.opacity = 1;
            } else if (liftX < -0.05) {
                liftHorizHead.setAttribute('points', `${liftX + 0.1},${liftY - 0.06} ${liftX + 0.1},${liftY + 0.06} ${liftX},${liftY}`);
                liftHorizText.textContent = "L·sin(ϕ)";
                liftHorizText.setAttribute('x', liftX / 2);
                liftHorizText.setAttribute('y', liftY - 0.1);
                liftHorizHead.style.opacity = 1;
            } else {
                liftHorizHead.style.opacity = 0;
                liftHorizText.textContent = "";
            }
            
            if (Math.abs(angle) > 2) {
                let arcRadius = 0.6;
                let startY = -arcRadius; 
                let endX = arcRadius * Math.sin(rad);
                let endY = -arcRadius * Math.cos(rad);
                let sweep = angle > 0 ? 1 : 0;
                
                bankArc.setAttribute('d', `M 0 0 L 0 ${startY} A ${arcRadius} ${arcRadius} 0 0 ${sweep} ${endX} ${endY} Z`);
                
                bankAngleText.setAttribute('x', arcRadius * Math.sin(rad/2) * 1.3);
                bankAngleText.setAttribute('y', -arcRadius * Math.cos(rad/2) * 1.3);
                bankAngleText.textContent = Math.abs(angle) + '°';
            } else {
                bankArc.setAttribute('d', '');
                bankAngleText.textContent = '';
            }
        }
    }

    initMathCircle();
    initAviationPhysics();
});
