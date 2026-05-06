// ----------------------------- إدارة الحصالة -------------------------
let currentBalance = 0;
const goalTarget = 500;

function updateUI() {
    document.getElementById('balanceDisplay').innerText = currentBalance.toFixed(3);
    const percent = Math.min(100, (currentBalance / goalTarget) * 100);
    document.getElementById('progressFill').style.width = percent + '%';
    const remaining = Math.max(0, goalTarget - currentBalance);
    document.getElementById('remainingText').innerHTML = `المتبقي: ${remaining.toFixed(3)} د.أ`;
    localStorage.setItem('piggyBalanceJOD', currentBalance);
    
    if(currentBalance >= goalTarget && !window.celebratedFlag) {
        window.celebratedFlag = true;
        setTimeout(() => {
            addChatMessage('bot', '🎉🎉 مبروووك! لقد حققتِ هدف الـ 500 دينار! أنتِ رائعة في الادخار. 🎯');
        }, 300);
    } else if(currentBalance < goalTarget) {
        window.celebratedFlag = false;
    }
}

function addMoney(amount) {
    if(amount > 0) {
        currentBalance += amount;
        updateUI();
        if(amount >= 5) addChatMessage('bot', `💪 رائعة! أضفتِ ${amount.toFixed(2)} دينار. أنتِ أقرب لهدفك!`);
    }
}

function withdrawMoney() {
    let amount = prompt("💸 كم تريدين سحبها؟ (بالدينار)", "5");
    if(amount !== null) {
        amount = parseFloat(amount);
        if(isNaN(amount) || amount <= 0) return alert("المبلغ غير صالح");
        if(amount > currentBalance) {
            alert(`⚠️ رصيدك الحالي ${currentBalance.toFixed(3)} دينار فقط`);
            addChatMessage('bot', `الرصيد الحالي ${currentBalance.toFixed(3)} د.أ، لا يمكن سحب أكثر.`);
        } else {
            currentBalance -= amount;
            updateUI();
            addChatMessage('bot', `تم سحب ${amount.toFixed(3)} دينار. استمري بالادخار 🌱`);
            alert(`تم سحب ${amount.toFixed(3)} دينار.`);
        }
    }
}

function resetBalance() {
    if(confirm("هل أنتِ متأكدة؟ سيتم تفريغ الحصالة بالكامل.")) {
        currentBalance = 0;
        updateUI();
        addChatMessage('bot', '🔄 تم تفريغ الحصالة. بداية جديدة رائعة!');
    }
}

// ---------------------------- شات بوت ---------------------------
function addChatMessage(sender, text) {
    const messagesDiv = document.getElementById('chatMessages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender === 'bot' ? 'bot-message' : 'user-message'}`;
    msgDiv.innerHTML = `<div class="message-bubble">${text}</div>`;
    messagesDiv.appendChild(msgDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function getBotResponse(userMsg) {
    const msg = userMsg.toLowerCase().trim();
    if(msg.includes('نصيحة') || msg.includes('نصائح')) {
        const tips = [
            "📌 قاعدة 50/30/20: 50% احتياجات، 30% رغبات، 20% ادخار.",
            "💡 ابدئي بتحدي 52 أسبوعاً: ادخري في الأسبوع الأول 1 دينار، ثم زيدي دينار كل أسبوع.",
            "📊 تتبعي مصاريفك أسبوعياً، المفاجآت الصغيرة تهدر المدخرات.",
            "🎯 حولي الادخار لعادة أوتوماتيكية بمبلغ ثابت شهرياً."
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    }
    else if(msg.includes('تحدي')) {
        return "🎯 التحدي الذهبي: ادخري 0.50 دينار يومياً لمدة 3 أشهر ستحصلين على 45 ديناراً تقريباً. جربي؟";
    }
    else if(msg.includes('هدف') || msg.includes('هدفي')) {
        return `🎯 هدفك الحالي: ${goalTarget} دينار. تبقى ${(goalTarget-currentBalance).toFixed(2)} د.أ. أنتِ على بعد خطوات!`;
    }
    else if(msg.includes('رصيد') || msg.includes('كم معي')) {
        return `💰 رصيدك الحالي: ${currentBalance.toFixed(3)} دينار. استمري 👍`;
    }
    else if(msg.includes('شكرا')) {
        return "🌷 العفو! أنا سعيدة بمساعدتك. ادخار موفق!";
    }
    else {
        return "💬 يمكنني إعطاؤك نصيحة ادخارية، أو تحديث عن هدفك. اكتبي 'نصيحة' أو 'تحدي' أو 'رصيدي' 😊";
    }
}

function sendUserMessage() {
    const inputField = document.getElementById('chatInput');
    const userText = inputField.value.trim();
    if(userText === "") return;
    addChatMessage('user', userText);
    const reply = getBotResponse(userText);
    setTimeout(() => addChatMessage('bot', reply), 300);
    inputField.value = "";
}

// --------------------------- التحكم بالشات --------------------------
const overlay = document.getElementById('chatbotOverlay');
const openBtn = document.getElementById('openChatBtn');
const closeBtn = document.getElementById('closeChatBtn');

openBtn.addEventListener('click', () => {
    overlay.classList.add('open');
});
closeBtn.addEventListener('click', () => {
    overlay.classList.remove('open');
});

// --------------------------- الأزرار وتحميل البيانات -----------------
document.querySelectorAll('.btn-quick').forEach(btn => {
    btn.addEventListener('click', () => {
        let amt = parseFloat(btn.getAttribute('data-amount'));
        addMoney(amt);
    });
});

document.getElementById('addCustomBtn').addEventListener('click', () => {
    let amt = parseFloat(document.getElementById('customAmount').value);
    if(isNaN(amt) || amt <= 0) amt = 0.5;
    addMoney(amt);
});
document.getElementById('withdrawBtn').addEventListener('click', withdrawMoney);
document.getElementById('resetBtn').addEventListener('click', resetBalance);
document.getElementById('sendChatBtn').addEventListener('click', sendUserMessage);
document.getElementById('chatInput').addEventListener('keypress', (e) => { if(e.key === 'Enter') sendUserMessage(); });

function loadData() {
    const saved = localStorage.getItem('piggyBalanceJOD');
    if(saved !== null && !isNaN(parseFloat(saved))) currentBalance = parseFloat(saved);
    else currentBalance = 0;
    updateUI();
    const tipsArr = ["وفري 0.50 دينار يومياً = 182 دينار سنوياً", "خصصي يوماً دون مصاريف", "تحدى نفسك بهدف شهري"];
    document.querySelector('#smartTip small').innerText = tipsArr[Math.floor(Math.random()*tipsArr.length)];
}
loadData();
