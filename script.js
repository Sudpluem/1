const symbols = ['🍒', '🍋', '🍉', '💎', '7️⃣'];

// ดึง Element จาก HTML
const reel1 = document.getElementById('reel1');
const reel2 = document.getElementById('reel2');
const reel3 = document.getElementById('reel3');
const spinBtn = document.getElementById('spin-btn');
const balanceVal = document.getElementById('balance-val');
const betVal = document.getElementById('bet-val');
const message = document.getElementById('message');

let balance = 500; 
let currentBet = 10; // ค่าเริ่มต้นเบท

// ==========================================
// ⚙️ ZONE: ควบคุมโอกาสชนะ (WIN RATE CONTROL)
// ==========================================
// กำหนดเปอร์เซ็นต์โอกาสเกิดผลลัพธ์ (รวมกันต้องได้ 100)
const WIN_RATE_CONFIG = {
    jackpotPercent: 10,   // โอกาสได้ 3 ตัวตรง (แจ็คพอต) = 10%
    matchTwoPercent: 30,  // โอกาสได้ 2 ตัวตรง = 30%
    losePercent: 60       // โอกาสแพ้ (ไม่ซ้ำเลย) = 60%
};

// ฟังก์ชันเปลี่ยนยอดเงินเดิมพัน
function changeBet(amount) {
    currentBet = amount;
    betVal.innerText = currentBet;
    
    // ไฮไลต์ปุ่มที่เลือก
    const buttons = document.querySelectorAll('.bet-btn');
    buttons.forEach(btn => {
        if(btn.innerText === `$${amount}`) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}
// เรียกใช้งานครั้งแรกเพื่อให้ปุ่ม $10 ขึ้น Active
changeBet(10); 


spinBtn.addEventListener('click', () => {
    if (balance < currentBet) {
        message.innerText = "❌ เครดิตไม่พอสำหรับเบทนี้!";
        message.style.color = "#e74c3c";
        return;
    }

    // หักเงินตาม Bet ที่เลือก
    balance -= currentBet;
    balanceVal.innerText = balance;
    message.innerText = "กำลังหมุน...";
    message.style.color = "#fff";
    spinBtn.disabled = true;

    // เล่นอนิเมชันหมุน
    reel1.classList.add('spinning');
    reel2.classList.add('spinning');
    reel3.classList.add('spinning');

    // คำนวณผลลัพธ์ล่วงหน้าตาม Win Rate ก่อนที่วงล้อจะหยุด
    const finalResult = generateControlledResult();

    // ทยอยหยุดวงล้อตามผลลัพธ์ที่คำนวณไว้
    setTimeout(() => {
        reel1.innerText = finalResult[0];
        reel1.classList.remove('spinning');
    }, 600);

    setTimeout(() => {
        reel2.innerText = finalResult[1];
        reel2.classList.remove('spinning');
    }, 1200);

    setTimeout(() => {
        reel3.innerText = finalResult[2];
        reel3.classList.remove('spinning');

        // คำนวณผลรางวัล
        checkResult(finalResult[0], finalResult[1], finalResult[2]);
        spinBtn.disabled = false;
    }, 1800);
});

// ==========================================
// 🎰 LOGIC: ควบคุมการสุ่มตามเรทที่ตั้งไว้
// ==========================================
function generateControlledResult() {
    const dice = Math.floor(Math.random() * 100); // สุ่มเลข 0-99

    // 1. ล็อกผลให้ได้ "แจ็คพอต" (3 ตัวตรง)
    if (dice < WIN_RATE_CONFIG.jackpotPercent) {
        const target = getRandomSymbol();
        return [target, target, target];
    } 
    // 2. ล็อกผลให้ได้ "รางวัลเล็ก" (2 ตัวตรง)
    else if (dice < (WIN_RATE_CONFIG.jackpotPercent + WIN_RATE_CONFIG.matchTwoPercent)) {
        const target1 = getRandomSymbol();
        let target2 = getRandomSymbol();
        // ประกันว่าตัวที่ 3 ต้องไม่ซ้ำเพื่อให้เป็นแค่ 2 ตัวตรง
        while(target2 === target1) { target2 = getRandomSymbol(); }
        
        // สลับตำแหน่งสุ่มๆ ให้ดูเป็นธรรมชาติ
        const positions = [
            [target1, target1, target2],
            [target1, target2, target1],
            [target2, target1, target1]
        ];
        return positions[Math.floor(Math.random() * 3)];
    } 
    // 3. ล็อกผลให้ "แพ้" (ไม่ซ้ำกันเลย)
    else {
        let r1 = getRandomSymbol();
        let r2 = getRandomSymbol();
        let r3 = getRandomSymbol();
        // วนลูปจนกว่าจะได้ 3 ตัวที่ไม่ซ้ำกันเลย
        while (r2 === r1) { r2 = getRandomSymbol(); }
        while (r3 === r1 || r3 === r2) { r3 = getRandomSymbol(); }
        return [r1, r2, r3];
    }
}

function getRandomSymbol() {
    return symbols[Math.floor(Math.random() * symbols.length)];
}

// ฟังก์ชันตรวจรางวัล + คูณตามยอด Bet
function checkResult(r1, r2, r3) {
    if (r1 === r2 && r2 === r3) {
        // อัตราจ่ายแจ็คพอตปกติ 10 เท่าของ Bet
        let multiplier = 10; 
        
        // ถ้าได้ 7️⃣ หรือ 💎 จะได้โบนัสเป็น 25 เท่าของ Bet
        if (r1 === '7️⃣' || r1 === '💎') multiplier = 25;

        const winAmount = currentBet * multiplier;
        balance += winAmount;
        message.innerText = `🎉 JACKPOT! ชนะ x${multiplier} ได้รับ $${winAmount} 👑`;
        message.style.color = "#f1c40f";
    } 
    else if (r1 === r2 || r2 === r3 || r1 === r3) {
        // อัตราจ่ายรางวัลเล็ก 2 เท่าของ Bet
        const winAmount = currentBet * 2;
        balance += winAmount;
        message.innerText = `✨ ชนะ 2 ตัว! ได้รับ $${winAmount}`;
        message.style.color = "#2ecc71";
    } 
    else {
        message.innerText = "💸 เสียใจด้วยนะ รอบหน้าเอาใหม่!";
        message.style.color = "#bdc3c7";
    }
    
    balanceVal.innerText = balance;
}
