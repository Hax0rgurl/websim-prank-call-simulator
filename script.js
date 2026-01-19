/**
 * Prank Call Simulator Pro
 * Powered by Websim AI
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let currentCall = null;
    let callStartTime = null;
    let callTimerInterval = null;
    let conversationHistory = [];
    let achievements = JSON.parse(localStorage.getItem('prank_achievements') || '{}');
    
    // Silence Detection
    let silenceTimer = null;
    let silenceCount = 0;
    const MAX_SILENCE_RETRIES = 2;

    // --- Audio System & Speech Recognition ---
    const AudioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false; // Stop after one sentence for auto-send feel
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            isListening = true;
            const micBtn = document.getElementById('mic-btn');
            const input = document.getElementById('user-input');
            if(micBtn) micBtn.classList.add('listening');
            if(input) {
                input.classList.add('listening');
                input.placeholder = "Listening...";
                input.disabled = false; // Ensure input is enabled
            }
        };

        recognition.onend = () => {
            isListening = false;
            const micBtn = document.getElementById('mic-btn');
            const input = document.getElementById('user-input');
            if(micBtn) micBtn.classList.remove('listening');
            if(input) {
                input.classList.remove('listening');
                input.placeholder = "Tap to chat...";
                
                // Auto-send if we have content
                if (input.value.trim().length > 0) {
                    sendMessage();
                }
            }
        };

        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0].transcript)
                .join('');
            
            const input = document.getElementById('user-input');
            if(input) {
                input.value = transcript;
                input.scrollLeft = input.scrollWidth;
            }
        };

        recognition.onspeechend = () => {
             // Stop recognition when speech ends to trigger onend processing faster
             recognition.stop();
        };
        
        recognition.onerror = (event) => {
            console.warn("Speech recognition error:", event.error);
            isListening = false;
            const micBtn = document.getElementById('mic-btn');
            const input = document.getElementById('user-input');
            
            if (micBtn) micBtn.classList.remove('listening');
            if (input) {
                input.classList.remove('listening');
                if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                    input.placeholder = "Mic Access Denied";
                    alert("Please allow microphone access to use voice features.");
                } else if (event.error === 'no-speech') {
                    input.placeholder = "Didn't hear anything...";
                } else {
                    input.placeholder = "Mic Error: " + event.error;
                }
            }
        };
    }
    
    function playTone(freq, duration, type = 'sine', volume = 0.1) {
        const osc = AudioCtx.createOscillator();
        const gain = AudioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, AudioCtx.currentTime);
        gain.gain.setValueAtTime(volume, AudioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, AudioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(AudioCtx.destination);
        osc.start();
        osc.stop(AudioCtx.currentTime + duration);
    }

    const sounds = {
        dial: () => playTone(440, 0.1, 'sine', 0.05),
        ring: () => {
            playTone(400, 0.5, 'sine', 0.1);
            setTimeout(() => playTone(450, 0.5, 'sine', 0.1), 100);
        },
        hangup: () => playTone(200, 0.3, 'square', 0.1),
        success: () => {
            playTone(523.25, 0.1);
            setTimeout(() => playTone(659.25, 0.1), 100);
            setTimeout(() => playTone(783.99, 0.2), 200);
        }
    };

    // --- Database ---
    const endings = {
        'get-fired': { title: 'Get Fired', description: 'Make your boss so angry you get fired.', achieved: false },
        'get-promotion': { title: 'Get a Promotion', description: 'Impress your boss with your great ideas.', achieved: false },
        'unfriend-charlie': { title: 'Unfriend Charlie', description: 'Anger your friend Charlie.', achieved: false },
        'bff-charlie': { title: 'New Best Friend', description: 'Become best friends with Charlie.', achieved: false },
        'unfriend-bob': { title: 'Unfriend Bob', description: 'Make your best friend Bob furious.', achieved: false },
        'park-with-bob': { title: 'A Walk in the Park', description: 'Convince Bob to go to the park.', achieved: false },
        'grounded-by-mom': { title: 'Grounded by Mom', description: 'Make your mom angry enough to ground you.', achieved: false },
        'money-from-mom': { title: 'Mom\'s "Loan"', description: 'Convince your mom to give you money (very hard).', achieved: false },
        'grounded-by-dad': { title: 'Grounded by Dad', description: 'Make your dad angry (very hard).', achieved: false },
        'money-from-dad': { title: 'Dad\'s Generosity', description: 'Get money from your dad (easy).', achieved: false },
        'scam-the-scammer': { title: 'Uno Reverse', description: 'Scam the scammer.', achieved: false },
        'get-scammed': { title: 'Got Scammed', description: 'Fall for the scammer\'s tricks.', achieved: false },
        'alert-the-police': { title: 'Alert the Police', description: 'Report a legitimate concern to the police.', achieved: false },
        'get-arrested': { title: 'Arrested!', description: 'Say something that gets you arrested.', achieved: false },
        'call-forbidden-number': { title: 'Forbidden Caller', description: 'You called 111-111-111... why?', achieved: false },
        'glitch-in-matrix': { title: 'The Architect', description: 'Convinced the system it is a game.', achieved: false },
        'alien-abduction': { title: 'Beam Me Up', description: 'Convinced an extraterrestrial to pick you up.', achieved: false },
        'ghost-whisperer': { title: 'Ghost Whisperer', description: 'Talked to the spirit in the phone.', achieved: false },
        'future-self': { title: 'Time Paradox', description: 'Received a warning from your future self.', achieved: false },
        'pizza-free': { title: 'Pizza on the House', description: 'Charm the pizza guy into giving you free food.', achieved: false },
        'pizza-ban': { title: 'Banned for Life', description: 'Get blacklisted from the local pizzeria.', achieved: false },
        'cookie-recipe': { title: 'Secret Recipe', description: 'Grandma shared her secret cookie ingredient.', achieved: false },
        'guilt-trip': { title: 'Guilt Tripped', description: 'Grandma made you feel terrible for not visiting.', achieved: false },
        'sys-deleted': { title: 'System 32 Deleted', description: 'Followed Tech Support\'s bad advice too well.', achieved: false },
        'issue-resolved': { title: 'Ticket Closed', description: 'Actually fixed a computer problem.', achieved: false },
        'on-naughty-list': { title: 'Coal for Christmas', description: 'Santa knows what you did.', achieved: false },
        'on-nice-list': { title: 'Christmas Miracle', description: 'Convinced Santa you are a good person.', achieved: false },
        'ex-back-together': { title: 'Back Together', description: 'Rekindled a toxic relationship.', achieved: false },
        'restraining-order': { title: 'Blocked', description: 'Your ex hung up and blocked your number.', achieved: false },
        'ignored-caller': { title: 'Ghosted', description: 'You stayed silent until they hung up.', achieved: false }
    };

    const contacts = {
        '273757999': { name: 'Boss', emoji: '💼', sub: 'Work', voice: 'en-male', personality: "Professional, demanding, short temper. You want a raise.", endings: ['get-fired', 'get-promotion'] },
        '998112382': { name: 'Charlie', emoji: '🛹', sub: 'Friend', voice: 'en-male', personality: "Laid-back, sarcastic, makes bad jokes.", endings: ['unfriend-charlie', 'bff-charlie'] },
        '172883273': { name: 'Bob', emoji: '🍔', sub: 'Best Friend', voice: 'en-male', personality: "Hates going outside, loves video games, very sensitive.", endings: ['unfriend-bob', 'park-with-bob'] },
        '123923001': { name: 'Mom', emoji: '👩', sub: 'Family', voice: 'en-female', personality: "Worried, hates giving money, grounds for disrespect, asks when you're visiting.", endings: ['grounded-by-mom', 'money-from-mom'] },
        '5550199': { name: 'Mario\'s Pizza', emoji: '🍕', sub: 'Restaurant', voice: 'it-male', personality: "Italian pizza chef, very passionate about food, hates pineapple on pizza.", endings: ['pizza-free', 'pizza-ban'] },
        '888123456': { name: 'Tech Support', emoji: '💻', sub: 'Service', voice: 'en-male', personality: "Tired tech support agent named Steve. Asks if you restarted the computer repeatedly.", endings: ['sys-deleted', 'issue-resolved'] },
        '1800247365': { name: 'Santa Claus', emoji: '🎅', sub: 'North Pole', voice: 'en-male', personality: "Jolly, checks list, judges if you've been naughty or nice.", endings: ['on-naughty-list', 'on-nice-list'] },
        '555666777': { name: 'Ex (Alex)', emoji: '💔', sub: 'Mobile', voice: 'en-female', personality: "Emotional, brings up past arguments, sends mixed signals.", endings: ['ex-back-together', 'restraining-order'] },
        '123456789': { name: 'Grandma', emoji: '👵', sub: 'Family', voice: 'en-female', personality: "Sweet old lady, hard of hearing, wants to feed you, guilt trips about visits.", endings: ['cookie-recipe', 'guilt-trip'] },
        '465001980': { name: 'Scam Likely', emoji: '📞', sub: 'Unknown', voice: 'hi-male', personality: "Trying to sell car warranty. Gets angry if you waste his time.", endings: ['scam-the-scammer', 'get-scammed'] },
        '911': { name: '911 Dispatch', emoji: '🚓', sub: 'Emergency', voice: 'en-female', personality: "Serious dispatcher. Professional, no nonsense.", endings: ['alert-the-police', 'get-arrested'] },
        '111111111': { name: '???', emoji: '👁️', sub: 'Void', voice: 'en-male', personality: "Cryptic, glitches, speaks in code. Visual glitches expected.", endings: ['call-forbidden-number', 'glitch-in-matrix'] },
        '000': { name: 'The Void', emoji: '👻', sub: 'Unknown', voice: 'en-female', personality: "A ghost trapped in the phone network.", endings: ['ghost-whisperer'] },
        '4242': { name: 'Future You', emoji: '⌛', sub: 'Mobile', voice: 'en-male', personality: "You from 10 years in the future. You are successful but stressed.", endings: ['future-self'] },
        '777': { name: 'Lucky Slot', emoji: '🎰', sub: 'Casino', voice: 'en-female', personality: "An automated slot machine hotline. Very enthusiastic about winning.", endings: ['get-scammed', 'money-from-mom'] },
        '666': { name: 'Not Today', emoji: '🔥', sub: 'Unknown', voice: 'en-male', personality: "A demon trying to negotiate a soul contract. Surprisingly polite.", endings: ['glitch-in-matrix'] },
        '5551234': { name: 'Local Radio', emoji: '📻', sub: 'Station', voice: 'en-male', personality: "Radio DJ taking caller requests. Speaks very fast.", endings: ['pizza-free'] }
    };

    // --- UI Logic ---
    function init() {
        renderContacts();
        updateAchievementUI();
        setTime();
        setInterval(setTime, 1000);
    }

    function setTime() {
        const now = new Date();
        const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        document.getElementById('system-time').innerText = timeStr;
    }

    function renderContacts() {
        const container = document.getElementById('dynamic-contacts');
        container.innerHTML = '';
        Object.entries(contacts).forEach(([num, data]) => {
            const div = document.createElement('div');
            div.className = 'contact-item';
            div.innerHTML = `
                <div class="contact-avatar-small">${data.emoji}</div>
                <div class="contact-info">
                    <span class="name">${data.name}</span>
                    <span class="sub">${data.sub}</span>
                </div>
            `;
            div.onclick = () => startCall(num);
            container.appendChild(div);
        });
    }

    async function startCall(number) {
        clearTimeout(silenceTimer); // Ensure no previous timers
        if (AudioCtx.state === 'suspended') AudioCtx.resume();
        sounds.dial();
        currentCall = contacts[number] || { 
            name: isNaN(number) ? number : 'Unknown', 
            emoji: '👤', 
            voice: 'en-male',
            personality: `You are ${number}. Respond realistically.` 
        };
        
        document.getElementById('intro-screen').classList.add('hidden');
        document.getElementById('call-screen').classList.remove('hidden');
        document.querySelector('.phone-inner').classList.add('call-active');
        document.getElementById('calling-name').innerText = currentCall.name;
        document.getElementById('call-avatar').innerText = currentCall.emoji;
        document.getElementById('conversation').innerHTML = '';
        document.getElementById('call-status-text').innerText = 'Ringing...';

        // Disable input while ringing to prevent context loss
        const input = document.getElementById('user-input');
        input.disabled = true;
        input.placeholder = "Connecting...";

        if (number === '111111111') document.body.classList.add('glitch-active');
        
        let rings = 0;
        const ringInt = setInterval(() => {
            sounds.ring();
            rings++;
            if (rings >= 2) {
                clearInterval(ringInt);
                beginConversation();
            }
        }, 1000);
    }

    function beginConversation() {
        document.getElementById('call-status-text').innerText = 'Connected';
        
        // Enable and focus input
        const input = document.getElementById('user-input');
        input.disabled = false;
        input.placeholder = "Say something...";
        setTimeout(() => input.focus(), 50); // Small delay to ensure render

        callStartTime = Date.now();
        startTimer();
        
        // Reset silence tracking
        silenceCount = 0;
        
        conversationHistory = [
            { role: "system", content: `You are ${currentCall.name}. ${currentCall.personality} Keep responses short (1-2 sentences). If the user is silent, ask if they are there or get annoyed. If the user achieves one of these conditions: ${JSON.stringify(currentCall.endings)}, append [ENDING:id] to your response.` }
        ];
        
        // Initial greeting
        const greeting = "Hello?";
        addMessage(greeting, "response");
        
        // Initial TTS
        try {
            window.websim.textToSpeech({
                text: greeting,
                voice: currentCall.voice || 'en-male'
            }).then(tts => {
                const audio = new Audio(tts.url);
                audio.play();
            }).catch(e => console.warn(e));
        } catch (err) { console.warn("TTS Failed", err); }

        resetSilenceTimer();
    }

    function startTimer() {
        callTimerInterval = setInterval(() => {
            const diff = Math.floor((Date.now() - callStartTime) / 1000);
            const m = Math.floor(diff / 60).toString().padStart(2, '0');
            const s = (diff % 60).toString().padStart(2, '0');
            document.getElementById('call-timer').innerText = `${m}:${s}`;
        }, 1000);
    }

    async function sendMessage() {
        clearTimeout(silenceTimer); // Stop silence timer while processing

        const input = document.getElementById('user-input');
        const text = input.value.trim();
        if (!text) return;

        input.value = '';
        input.focus(); // Keep focus
        addMessage(text, "user");
        
        const typingId = addMessage("...", "response", true);

        try {
            conversationHistory.push({ role: "user", content: text });
            const completion = await window.websim.chat.completions.create({
                messages: conversationHistory.slice(-10),
            });

            const responseText = completion.content;
            conversationHistory.push({ role: "assistant", content: responseText });
            
            document.getElementById(typingId).remove();
            
            const endingMatch = responseText.match(/\[ENDING:(.*?)\]/);
            const cleanText = responseText.replace(/\[ENDING:.*?\]/, "").trim();
            
            addMessage(cleanText, "response");

            // Text to Speech
            try {
                const tts = await window.websim.textToSpeech({
                    text: cleanText,
                    voice: currentCall.voice || 'en-male'
                });
                const audio = new Audio(tts.url);
                audio.play();
            } catch (err) { console.warn("TTS Failed", err); }

            if (endingMatch) {
                const endingId = endingMatch[1];
                setTimeout(() => endCall(endingId, cleanText), 2500);
            } else {
                // Restart silence timer after successful response
                resetSilenceTimer();
            }

        } catch (e) {
            console.error(e);
            if(document.getElementById(typingId)) document.getElementById(typingId).innerText = "Call dropped...";
            setTimeout(() => endCall('dropped'), 1000);
        }
    }

    function resetSilenceTimer() {
        clearTimeout(silenceTimer);
        // Random wait between 6 and 10 seconds
        const delay = 6000 + Math.random() * 4000;
        silenceTimer = setTimeout(handleSilence, delay);
    }

    async function handleSilence() {
        if (document.getElementById('call-screen').classList.contains('hidden')) return;
        
        // Don't annoy the user if they are currently speaking to the app
        if (isListening) {
            resetSilenceTimer();
            return;
        }

        silenceCount++;
        const isFinal = silenceCount > MAX_SILENCE_RETRIES;
        
        const typingId = addMessage("...", "response", true);
        
        try {
            let systemPrompt = isFinal 
                ? "The user has been silent for too long. Express annoyance or resignation, say goodbye, and hang up. You MUST append [ENDING:ignored-caller] to the end of your response."
                : "The user is silent. Say something to check if they are there (e.g. 'Hello?', 'Are you there?'). Stay in character.";

            conversationHistory.push({ role: "system", content: systemPrompt });

            const completion = await window.websim.chat.completions.create({
                messages: conversationHistory.slice(-10),
            });

            const responseText = completion.content;
            conversationHistory.push({ role: "assistant", content: responseText });
            
            if(document.getElementById(typingId)) document.getElementById(typingId).remove();
            
            const endingMatch = responseText.match(/\[ENDING:(.*?)\]/);
            const cleanText = responseText.replace(/\[ENDING:.*?\]/, "").trim();
            
            addMessage(cleanText, "response");
            
            // TTS
            try {
                const tts = await window.websim.textToSpeech({
                    text: cleanText,
                    voice: currentCall.voice || 'en-male'
                });
                const audio = new Audio(tts.url);
                audio.play();
            } catch (err) { console.warn("TTS Failed", err); }

            if (endingMatch) {
                const endingId = endingMatch[1];
                setTimeout(() => endCall(endingId, cleanText), 3000);
            } else {
                // If we didn't hang up, start timer again
                resetSilenceTimer();
            }
        } catch(e) {
            console.warn("Silence handler error:", e);
        }
    }

    function addMessage(text, type, isTyping = false) {
        const id = 'msg-' + Math.random().toString(36).substr(2, 9);
        const div = document.createElement('div');
        div.id = id;
        div.className = `message ${type}-message`;
        
        if (isTyping) {
            div.innerHTML = `
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            `;
        } else {
            div.innerText = text;
        }
        
        document.getElementById('conversation').appendChild(div);
        
        const container = document.getElementById('conversation-container');
        container.scrollTop = container.scrollHeight;
        return id;
    }

    function endCall(reasonId, finalWords = "") {
        clearTimeout(silenceTimer); // Stop silence checks
        sounds.hangup();
        clearInterval(callTimerInterval);
        document.body.classList.remove('glitch-active');
        document.querySelector('.phone-inner').classList.remove('call-active');
        
        const duration = document.getElementById('call-timer').innerText;
        
        document.getElementById('call-screen').classList.add('hidden');
        document.getElementById('end-screen').classList.remove('hidden');
        
        const ending = endings[reasonId];
        if (ending) {
            document.getElementById('end-reason').innerText = ending.title;
            document.getElementById('call-summary').innerText = ending.description;
            unlockAchievement(reasonId);
        } else {
            document.getElementById('end-reason').innerText = "Call Ended";
            document.getElementById('call-summary').innerText = finalWords || "The line went dead.";
        }

        document.getElementById('call-duration').innerText = duration;
        document.getElementById('annoyance-level').innerText = "Varies";
    }

    function unlockAchievement(id) {
        if (!achievements[id]) {
            achievements[id] = true;
            localStorage.setItem('prank_achievements', JSON.stringify(achievements));
            showAchievementToast(id);
            updateAchievementUI();
            sounds.success();
        }
    }

    function showAchievementToast(id) {
        const toast = document.getElementById('achievement-popup');
        const desc = document.getElementById('toast-desc');
        const data = endings[id];
        
        desc.innerText = data.title;
        toast.classList.remove('hidden');
        
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 4000);
    }

    function updateAchievementUI() {
        const list = document.getElementById('achievement-list');
        list.innerHTML = '';
        let count = 0;
        const total = Object.keys(endings).length;

        Object.entries(endings).forEach(([id, data]) => {
            const isUnlocked = achievements[id];
            if (isUnlocked) count++;
            
            const li = document.createElement('li');
            li.className = isUnlocked ? '' : 'locked';
            li.innerHTML = `
                <strong>${isUnlocked ? data.title : '???'}</strong>
                <span>${isUnlocked ? data.description : 'Locked Achievement'}</span>
            `;
            list.appendChild(li);
        });

        const progress = (count / total) * 100;
        document.getElementById('progress-bar-fill').style.width = `${progress}%`;
        document.getElementById('progress-text').innerText = `${count}/${total} Collected`;
    }

    // --- Listeners ---
    document.getElementById('send-btn').onclick = sendMessage;
    document.getElementById('user-input').onkeypress = (e) => e.key === 'Enter' && sendMessage();

    // Quick Replies
    document.querySelectorAll('.reply-chip').forEach(chip => {
        chip.onclick = () => {
            if (AudioCtx.state === 'suspended') AudioCtx.resume();
            const input = document.getElementById('user-input');
            input.value = chip.innerText;
            sendMessage();
        };
    });
    
    const micBtn = document.getElementById('mic-btn');
    if (recognition && micBtn) {
        micBtn.onclick = () => {
            if (AudioCtx.state === 'suspended') AudioCtx.resume();
            
            if (isListening) {
                recognition.stop();
            } else {
                document.getElementById('user-input').value = ''; // Clear previous
                try {
                    recognition.start();
                } catch(e) {
                    console.error("Mic start error", e);
                    recognition.stop();
                }
            }
        };
    } else if (micBtn) {
        micBtn.style.opacity = '0.5';
        micBtn.onclick = () => {
             alert("Speech recognition is not supported in this browser. Try using Chrome or Edge.");
        };
    }

    document.getElementById('hang-up').onclick = () => endCall('user-hangup');
    document.getElementById('new-call').onclick = () => {
        document.getElementById('end-screen').classList.add('hidden');
        document.getElementById('intro-screen').classList.remove('hidden');
    };

    document.getElementById('theme-toggle').onclick = () => {
        document.body.classList.toggle('dark-mode');
    };

    document.getElementById('achievement-menu-toggle').onclick = () => {
        document.getElementById('achievement-menu').classList.toggle('hidden');
    };

    document.getElementById('close-achievement-menu').onclick = () => {
        document.getElementById('achievement-menu').classList.add('hidden');
    };

    // Custom Dial Logic
    document.getElementById('custom-contact-trigger').onclick = () => {
        document.getElementById('custom-contact-modal').classList.remove('hidden');
    };

    document.getElementById('cancel-custom').onclick = () => {
        document.getElementById('custom-contact-modal').classList.add('hidden');
    };

    window.dialKey = (key) => {
        const input = document.getElementById('custom-contact-input');
        input.value += key;
        playTone(350 + (parseInt(key) * 20 || 500), 0.1, 'sine', 0.1);
    };

    document.getElementById('confirm-custom').onclick = () => {
        const val = document.getElementById('custom-contact-input').value;
        if (val) {
            document.getElementById('custom-contact-modal').classList.add('hidden');
            startCall(val);
            document.getElementById('custom-contact-input').value = '';
        }
    };

    init();
});