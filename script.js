// รายการสัญลักษณ์ในตู้สล็อต
const symbols = ['🍒', '🍋', '🍉', '💎', '7️⃣'];

// อ้างอิง Element จาก HTML
const reel1 = document.getElementById('reel1');
const reel2 = document.getElementById('reel2');
const reel3 = document.getElementById('reel3');
const spinBtn = document.getElementById('spin-btn');
const balanceVal = document.getElementById('balance-val');
const message = document.getElementById('message');

let balance = 100; // เงินเริ่มต้น
const spinCost = 10; // ค่าสปินต่อรอบ

spinBtn.addEventListener('click', () => {
    // 1. ตรวจสอบเงินเดิมพัน
    if (balance < spinCost) {
        message.innerText = "❌ เงินไม่พอแล้วครับ!";
        message.style.color = "#e74c3c";
        return;
    }

    // 2. หักเงินและอัปเดตหน้าจอ
    balance -= spinCost;
    balanceVal.innerText = balance;
    message.innerText = "กำลังหมุน...";
    message.style.color = "#fff";
    spinBtn.disabled = true; // ปิดปุ่มชั่วคราวกันกดรัวๆ

    // 3. ใส่ Animation ตอนหมุน (ใส่คลาส CSS)
    reel1.classList.add('spinning');
    reel2.classList.add('spinning');
    reel3.classList.add('spinning');

    // 4. สุ่มหน่วงเวลาหยุด (ให้หยุดทีละวงล้อเพื่อความสมจริง)
    setTimeout(() => {
        const res1 = getRandomSymbol();
        reel1.innerText = res1;
        reel1.classList.remove('spinning');
    }, 600);

    setTimeout(() => {
        const res2 = getRandomSymbol();
        reel2.innerText = res2;
        reel2.classList.remove('spinning');
    }, 1200);

    setTimeout(() => {
        const res3 = getRandomSymbol();
        reel3.innerText = res3;
        reel3.classList.remove('spinning');

        // วงล้อสุดท้ายหยุดแล้ว ตรวจสอบรางวัล
        checkResult(reel1.innerText, reel2.innerText, reel3.innerText);
        spinBtn.disabled = false; // เปิดให้กดปุ่มได้อีกครั้ง
    }, 1800);
});

// ฟังก์ชันสุ่มสัญลักษณ์
function getRandomSymbol() {
    const randomIndex = Math.floor(Math.random() * symbols.length);
    return symbols[randomIndex];
}

// ฟังก์ชันตรวจรางวัล
function checkResult(r1, r2, r3) {
    if (r1 === r2 && r2 === r3) {
        // ชนะแจ็คพอต (เหมือนกัน 3 ตัว)
        let winAmount = 100;
        
        // โบนัสพิเศษถ้าได้เลข 7️⃣ หรือ 💎
        if (r1 === '7️⃣' || r1 === '💎') winAmount = 250;

        balance += winAmount;
        message.innerText = `🎉 JACKPOT! คุณชนะ $${winAmount} 👑`;
        message.style.color = "#f1c40f";
    } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        // ชนะรางวัลเล็ก (เหมือนกัน 2 ตัว)
        balance += 20;
        message.innerText = "✨ ชนะรางวัลเล็ก! ได้ $20";
        message.style.color = "#2ecc71";
    } else {
        // แพ้
        message.innerText = "💸 เสียใจด้วยนะ รอบหน้าเอาใหม่!";
        message.style.color = "#bdc3c7";
    }
    
    // อัปเดตยอดเงินล่าสุด
    balanceVal.innerText = balance;
}