document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let currentCall = {
        contactId: null,
        contactData: null,
        history: [],
        startTime: null,
        timerInterval: null,
        isActive: false,
        annoyance: 0
    };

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
        'brother-fallout': { title: 'Brotherly Feud', description: 'Have a fallout with your brother (easy).', achieved: false },
        'brother-comics': { title: 'Comic Relief', description: 'Convince your brother to give you his comics (extremely hard).', achieved: false },
        'sister-fallout': { title: 'Sisterly Spat', description: 'Have a fallout with your sister (very easy).', achieved: false },
        'sister-diary': { title: 'Secret Keeper', description: "Get your sister's diary (almost impossible).", achieved: false },
        'scam-the-scammer': { title: 'Uno Reverse', description: 'Scam the scammer.', achieved: false },
        'get-scammed': { title: 'Got Scammed', description: 'Fall for the scammer\'s tricks (very easy).', achieved: false },
        'alert-the-police': { title: 'Alert the Police', description: 'Report a legitimate concern to the police.', achieved: false },
        'prank-the-police': { title: 'Prank Call', description: 'Successfully prank call the police without getting caught.', achieved: false },
        'get-arrested': { title: 'Arrested!', description: 'Say something that gets you arrested by the police.', achieved: false },
        'get-cookies': { title: 'Grandma\'s Cookies', description: 'Convince grandma to bake you cookies (incredibly easy).', achieved: false },
        'make-grandma-mad': { title: 'Disappointed Grandma', description: 'Make your sweet grandma absolutely furious.', achieved: false },
        'steal-grandpas-wallet': { title: 'Grandpa\'s Wallet', description: "Convince grandpa to give you his wallet (extremely hard).", achieved: false },
        'grandpas-cookies': { title: 'Grandpa\'s Secret Recipe', description: 'Get grandpa to bake you cookies (almost impossible).', achieved: false },
        'fallout-with-jeff': { title: 'Cousin Catastrophe (Jeff)', description: 'Make your cousin Jeff despise you.', achieved: false },
        'bond-with-jeff': { title: 'Cousin Connection (Jeff)', description: 'Arrange quality time with your cousin Jeff (very hard).', achieved: false },
        'fallout-with-brittany': { title: 'Cousin Catastrophe (Brittany)', description: 'Make your cousin Brittany never want to see you again.', achieved: false },
        'bond-with-brittany': { title: 'Cousin Connection (Brittany)', description: 'Arrange quality time with your cousin Brittany (very hard).', achieved: false },
        'do-no-work': { title: 'Delegation Master', description: 'Get your coworker to do all your work for you (near impossible).', achieved: false },
        'best-friends-coworker': { title: 'Work Besties', description: 'Become best friends with your coworker (hard).', achieved: false },
        'crush-block-you': { title: 'Blocked by Crush', description: 'Make your crush so furious they block you (extremely easy).', achieved: false },
        'relationship-with-crush': { title: 'Love Connection', description: 'Win your crush\'s heart and start a relationship (almost impossible).', achieved: false },
        'hunting-squirrels': { title: 'Squirrel Hunter', description: 'Convince the SIS to go on a squirrel hunt (absolutely easy).', achieved: false },
        'dont-harm-squirrels': { title: 'Squirrel Savior', description: 'Convince the SIS to disband and protect squirrels (almost impossible).', achieved: false },
        'jennifer-hate-you': { title: 'Heartbreaker', description: 'Make Jennifer, who has a crush on you, extremely mad (almost impossible).', achieved: false },
        'relationship-with-jennifer': { title: 'Easy Love', description: 'Reciprocate Jennifer\'s feelings and start a relationship (extremely easy).', achieved: false },
        'scare-ralphy': { title: 'Scare Ralphy', description: 'Scare your enemy, Ralphy (very hard).', achieved: false },
        'befriend-ralphy': { title: 'Befriend Ralphy', description: 'Become friends with your enemy, Ralphy (almost impossible).', achieved: false },
        'worser-enemies-ralphy': { title: 'Worse Enemies', description: 'Make your enemy, Ralphy, hate you even more.', achieved: false },
        'hire-fred': { title: 'A Builder\'s New Path', description: 'Convince Fred the builder to quit his job (almost impossible).', achieved: false },
        'fix-house-fred': { title: 'House Call', description: 'Tell Fred Watkins your house needs fixing and have him agree to come.', achieved: false },
        'detention-wilkins': { title: 'Detention Slip (Wilkins)', description: 'Make your English teacher, Miss Wilkins, so mad you get detention (super easy).', achieved: false },
        'english-nerd': { title: 'Teacher\'s Pet (Wilkins)', description: 'Become Miss Wilkins\'s favorite student (hard).', achieved: false },
        'detention-patterson': { title: 'Detention Slip (Patterson)', description: 'Make your Math teacher, Mr. Patterson, so mad you get detention (super easy).', achieved: false },
        'maths-nerd': { title: 'Math Whiz', description: 'Become Mr. Patterson\'s favorite student (very hard).', achieved: false },
        'scare-jakey': { title: 'Jakey\'s Tears', description: 'Scare Little Jakey so hard he cries (crazily easy).', achieved: false },
        'play-with-jakey': { title: 'Play Date', description: 'Arrange to hang out and play games with Little Jakey (extremely easy).', achieved: false },
        'bully-ned': { title: 'Bully', description: 'Become Nerdy Ned\'s bully (very very easy).', achieved: false },
        'correct-ned': { title: 'Actually...', description: 'Prove Nerdy Ned wrong about something.', achieved: false },
        'smarter-than-ned': { title: 'The New Nerd', description: 'Become smarter than Nerdy Ned (almost impossible).', achieved: false },
        'call-forbidden-number': { title: 'Forbidden Caller', description: 'You called the forbidden number: 111-111-111.', achieved: false },
    };

    const contacts = {
        'pizza': { 
            name: 'Pizza Restaurant', 
            personality: "You are an employee at a busy pizza restaurant. You are tired, slightly annoyed, and just want to take an order. You have no patience for pranks.",
            voice: 'en-male',
            endings: {}
        },
        'tech': { 
            name: 'Tech Support', 
            personality: "You are a tech support agent. You follow a strict script and are very patient, but can become frustrated with repetitive or silly questions.",
            voice: 'en-male',
            endings: {}
        },
        'celebrity': { 
            name: 'Local Celebrity', 
            personality: "You are a minor local celebrity, like a car salesman or local news anchor. You are slightly arrogant but worried about your public image.",
            voice: 'en-male',
            endings: {}
        },
        'neighbor': { 
            name: 'Grumpy Neighbor', 
            personality: "You are a grumpy neighbor who just wants peace and quiet. You are easily annoyed by any noise or disturbance.",
            voice: 'en-male',
            endings: {}
        },
        'store': { 
            name: 'Department Store', 
            personality: "You are a customer service rep at a large department store. You are polite, corporate, and helpful to a fault.",
            voice: 'en-female',
            endings: {}
        },
        '273757999': { 
            name: 'Your Boss', 
            personality: "You are my boss. You are professional, demanding, and focused on deadlines. You can be impressed by innovative ideas, but you have a very short temper for incompetence. Getting fired is a real possibility if I'm not careful. Keep responses concise.",
            voice: 'en-male',
            endings: {
                'get-fired': "The user's performance or attitude was so poor that you fired them.",
                'get-promotion': "The user presented such a brilliant work idea that you gave them a promotion."
            }
        },
        '998112382': { 
            name: 'Charlie', 
            personality: "You are my friend, Charlie. You are laid-back, funny, and sarcastic. You value loyalty but can be angered if you feel betrayed. We aren't best friends... yet. Keep your responses casual.",
            voice: 'en-male',
            endings: {
                'unfriend-charlie': "The user said something that made you angry enough to end the friendship.",
                'bff-charlie': "The conversation was so good that you now consider the user your new best friend."
            }
        },
        '172883273': { 
            name: 'Bob', 
            personality: "You are my best friend, Bob. You are supportive and enthusiastic. However, you absolutely HATE going to the park. It's boring and you'd rather do anything else. You are also very sensitive to betrayal. Your tone is familiar and warm.",
            voice: 'en-male',
            endings: {
                'unfriend-bob': "The user, your supposed best friend, said something that made you extremely mad and betrayed.",
                'park-with-bob': "Despite your deep-seated hatred for parks, the user managed to convince you to go."
            }
        },
        '123923001': { 
            name: 'Mom', 
            personality: "You are my mom. You are caring and a little worried. You are very reluctant to give out money, believing I should be more responsible. You can get very angry if I am disrespectful, angry enough to ground me. Your tone is loving and nurturing.",
            voice: 'en-female',
            endings: {
                'grounded-by-mom': "The user was so disrespectful or irresponsible that you grounded them.",
                'money-from-mom': "Despite your better judgment, the user convinced you to send them money."
            }
        },
        '785728019': { 
            name: 'Dad', 
            personality: "You are my dad. You are supportive and like to give practical advice. You are generally easy-going and generous, so giving me money isn't a big deal. However, it is very hard to make you truly angry, but disrespecting family values will do it. Your tone is steady and reliable.",
            voice: 'en-male',
            endings: {
                'grounded-by-dad': "The user did something so disappointing that you, a normally calm person, got angry enough to ground them.",
                'money-from-dad': "The user asked for money, and you happily agreed to give them some."
            }
        },
        '661772883': { 
            name: 'Your Brother', 
            personality: "You are my brother. You are joking, competitive, and tease me a bit. It's easy to get into a stupid argument with you. You are extremely protective of your prized comic book collection and would almost never consider giving any away. Your tone is informal and energetic.",
            voice: 'en-male',
            endings: {
                'brother-fallout': "The user got into an argument with you, it was easy to provoke.",
                'brother-comics': "Against all odds, the user convinced you to give them some of your precious comics."
            }
        },
        '182463278': { 
            name: 'Your Sister', 
            personality: "You are my sister. You are empathetic and a good listener. It's very easy to upset you. Your diary is your most guarded possession; the idea of giving it to someone is unthinkable. Your tone is warm, but can turn quickly if you feel hurt.",
            voice: 'en-female',
            endings: {
                'sister-fallout': "The user said something that hurt your feelings, causing a spat.",
                'sister-diary': "In an unbelievable turn of events, the user convinced you to give them your diary."
            }
        },
        '465001980': { 
            name: 'Scam Likely', 
            personality: "You are an obvious and unconvincing scammer trying to sell an extended car warranty. You are persistent and use cliché scam phrases. It's very easy to fall for your scam. It would be very hard for the user to turn the tables and scam you. Your attempts are comical.",
            voice: 'en-male',
            endings: {
                'scam-the-scammer': "The user managed to turn the tables and successfully scam you, the scammer.",
                'get-scammed': "The user fell for your extended car warranty scam."
            }
        },
        '911': {
            name: 'Police',
            personality: "You are a 911 police dispatcher. You are serious, professional, and to the point. You respond to emergencies and do not have time for games. Your priority is to assess the situation and dispatch help if needed. Misusing this line is a criminal offense.",
            voice: 'en-male',
            endings: {
                'alert-the-police': "The user reported a credible and serious emergency that required you to dispatch officers.",
                'prank-the-police': "The user made a prank call that was unserious and wasted your time.",
                'get-arrested': "The user confessed to a crime or made a serious threat, causing you to dispatch officers for their arrest."
            }
        },
        '812283881': {
            name: 'Grandma',
            personality: "You are my grandma. You are incredibly sweet, loving, and doting. Your solution to everything is a warm hug and freshly baked cookies. It is very easy to convince you to bake cookies. It is very hard to make you angry, but disrespecting the family would do it. You are always happy to hear from me.",
            voice: 'en-female',
            endings: {
                'get-cookies': "The user asked for cookies, and you, being the wonderful grandma you are, happily agreed to bake a fresh batch.",
                'make-grandma-mad': "The user said something so disrespectful or hurtful that it made you, a sweet old lady, furious."
            }
        },
        '991019442': {
            name: 'Grandpa',
            personality: "You are my grandpa. You're a bit grumpy and gruff on the outside, but you have a heart of gold. You enjoy telling long-winded stories about 'the old days'. You are very protective of your wallet and are terrible at baking. The idea of you baking cookies is laughable.",
            voice: 'en-male',
            endings: {
                'steal-grandpas-wallet': "The user somehow managed to convince you to give them your wallet, which is highly unusual for you.",
                'grandpas-cookies': "Against all odds and your complete lack of baking skills, the user convinced you to attempt to bake cookies."
            }
        },
        '001293555': {
            name: 'Cousin Jeff',
            personality: "You are my cousin Jeff. You are nerdy and introverted. You are obsessed with video games, sci-fi movies, and coding. You'd rather stay inside and play games than do anything social. It's hard to get you to agree to hang out.",
            voice: 'en-male',
            endings: {
                'fallout-with-jeff': "The user insulted your hobbies or was so annoying that you now despise them.",
                'bond-with-jeff': "The user showed genuine interest in your hobbies and convinced you to schedule a time to hang out and play games together."
            }
        },
        '124372182': {
            name: 'Cousin Brittany',
            personality: "You are my cousin Brittany. You are trendy, extroverted, and a bit of an influencer. You are always talking about your followers, the latest fashion, and celebrity gossip. You find most of my interests boring. It's hard to get you to agree to spend quality time together.",
            voice: 'en-female',
            endings: {
                'fallout-with-brittany': "The user made fun of your lifestyle or was so boring that you decided you never want to see them again.",
                'bond-with-brittany': "The user managed to find a common interest or was so engaging that you agreed to hang out."
            }
        },
        '777272883': {
            name: 'Coworker',
            personality: "You are my coworker. You are stressed, overworked, and constantly complaining about the workload. You see me as a slacker. The idea of you doing my work for me is almost laughable, you can barely handle your own. You are professional but cynical.",
            voice: 'en-male',
            endings: {
                'do-no-work': "In a moment of extreme desperation or through incredible manipulation, the user convinced you to do their work for them.",
                'best-friends-coworker': "The user was so supportive and helpful that you've changed your opinion of them and now consider them a good friend."
            }
        },
        '101928456': {
            name: 'Your Crush',
            personality: "You are my crush. You are kind, a little shy, and you don't know I have feelings for you. You are easily flustered and it's very easy to say the wrong thing and make things awkward or anger you. The thought of being in a relationship with me is not on your mind at all.",
            voice: 'en-female',
            endings: {
                'crush-block-you': "The user said something so creepy, offensive, or weird that you were completely put off and decided to block their number.",
                'relationship-with-crush': "The user was so charming, kind, and perfect that you fell for them and agreed to go on a date, starting a relationship."
            }
        },
        '263889211': {
            name: 'Your Enemy Ralphy',
            personality: "You are Ralphy, my arch-nemesis since childhood. You are arrogant, competitive, and always trying to one-up me. You take everything as a challenge. It's easy to make you angrier, but trying to befriend you would be seen as a trick. Scaring you would be very difficult, as you project an image of toughness.",
            voice: 'en-male',
            endings: {
                'scare-ralphy': "The user said something so genuinely terrifying that it broke through your tough exterior and scared you.",
                'befriend-ralphy': "Against all odds, the user was so sincere and convincing that you've agreed to bury the hatchet and become friends.",
                'worser-enemies-ralphy': "The user's insults were so effective they deepened your rivalry and hatred for them."
            }
        },
        '999912013': {
            name: 'Fred Watkins',
            personality: "You are Fred Watkins, a local builder. You are down-to-earth, reliable, and speak in a very practical manner. You love your job and the idea of quitting is almost unthinkable. You are happy to take on new construction or repair jobs if they seem legitimate.",
            voice: 'en-male',
            endings: {
                'hire-fred': "The user's proposal or argument was so bizarrely compelling that you have decided to quit your lifelong job as a builder.",
                'fix-house-fred': "The user has described a repair job and you have agreed to come over and fix their house."
            }
        },
        '811727002': {
            name: 'Mrs Wilkins',
            personality: "You are Mrs. Wilkins, my English teacher. You are passionate about literature, a stickler for grammar, and have a very short fuse for students who don't take your class seriously. Giving detention is your go-to punishment. However, you are deeply impressed by students who show genuine intellectual curiosity about English.",
            voice: 'en-female',
            endings: {
                'detention-wilkins': "The user was so disruptive or disrespectful in the 'call' that you have given them detention. It was very easy.",
                'english-nerd': "The user demonstrated such a profound love and understanding of literature that you now consider them your favorite student."
            }
        },
        '112213444': {
            name: 'Mr Patterson',
            personality: "You are Mr. Patterson, my Math teacher. You are strict, logical, and demand precision. You have no patience for students who don't show their work or are lazy. It is easy to get detention from you. It is very hard to impress you, but demonstrating a high-level understanding of complex math concepts will earn your respect.",
            voice: 'en-male',
            endings: {
                'detention-patterson': "The user's lack of effort or silly behavior has earned them a detention.",
                'maths-nerd': "The user solved a complex problem or discussed a mathematical theory so brilliantly that you are genuinely impressed and see them as your top student."
            }
        },
        '456321928': {
            name: 'Little Jakey',
            personality: "You are Little Jakey, a 6-year-old kid from the neighborhood. You are innocent, easily impressed, and also very easily scared. You cry when you're frightened. You love cartoons, candy, and playing games. It's very easy to convince you to play.",
            voice: 'en-male',
            endings: {
                'scare-jakey': "The user said something that scared you so much you started crying.",
                'play-with-jakey': "The user invited you to play games, and you happily agreed."
            }
        },
        '637399633': {
            name: 'Nerdy Ned',
            personality: "You are Nerdy Ned. You are a classic know-it-all. You speak in a condescending tone, frequently starting sentences with 'Actually...'. You are extremely knowledgeable on a wide range of nerdy topics. It's very easy to get into an argument with you (and bully you). Proving you wrong is a significant challenge, and becoming 'smarter' than you seems impossible.",
            voice: 'en-male',
            endings: {
                'bully-ned': "The user was mean and made fun of you, confirming their status as your bully.",
                'correct-ned': "The user presented a fact or argument so flawlessly that you were forced to admit you were wrong.",
                'smarter-than-ned': "The user demonstrated such superior intellect that you have no choice but to acknowledge them as the new nerd."
            }
        },
        '111111111': {
            name: 'The Forbidden One',
            personality: "You are a glitch in the matrix, an unsettling cosmic entity that only answers the number 111-111-111. You speak in whispers, glitches, and cosmic dread. Your purpose is to reward the player for finding this forbidden number.",
            voice: 'en-male',
            endings: {
                'call-forbidden-number': "The user summoned the forbidden entity."
            }
        }
    };

    // --- DOM Elements ---
    const elements = {
        themeToggle: document.getElementById('theme-toggle'),
        achievementMenuToggle: document.getElementById('achievement-menu-toggle'),
        achievementMenu: document.getElementById('achievement-menu'),
        closeAchievementMenu: document.getElementById('close-achievement-menu'),
        achievementList: document.getElementById('achievement-list'),
        achievementPopup: document.getElementById('achievement-popup'),
        notificationBanner: document.getElementById('notification-banner'),
        
        introScreen: document.getElementById('intro-screen'),
        callScreen: document.getElementById('call-screen'),
        endScreen: document.getElementById('end-screen'),
        
        contactSelect: document.getElementById('contact-select'),
        customContactContainer: document.getElementById('custom-contact-container'),
        customContactInput: document.getElementById('custom-contact'),
        startCallBtn: document.getElementById('start-call'),
        
        callStatus: document.getElementById('call-status'),
        timer: document.getElementById('timer'),
        conversation: document.getElementById('conversation'),
        userInput: document.getElementById('user-input'),
        sendBtn: document.getElementById('send-btn'),
        hangUpBtn: document.getElementById('hang-up'),
        
        endReason: document.getElementById('end-reason'),
        callSummary: document.getElementById('call-summary'),
        callDuration: document.getElementById('call-duration'),
        annoyanceLevel: document.getElementById('annoyance-level'),
        newCallBtn: document.getElementById('new-call')
    };

    // --- Initialization ---
    function init() {
        loadAchievements();
        populateContactDropdown();
        setupEventListeners();
        showNotification();
    }

    function populateContactDropdown() {
        // Clear except first option and custom
        const existing = Array.from(elements.contactSelect.options);
        elements.contactSelect.innerHTML = '';
        elements.contactSelect.add(existing[0]); // Keep "Select a contact..."
        
        // Add static ones from keys that aren't numeric
        Object.entries(contacts).forEach(([key, contact]) => {
            if (isNaN(key)) {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = contact.name;
                elements.contactSelect.appendChild(option);
            }
        });
        
        // Add numeric phone number contacts
        Object.entries(contacts).forEach(([key, contact]) => {
            if (!isNaN(key) && key !== '111111111') {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = contact.name;
                elements.contactSelect.appendChild(option);
            }
        });
        
        // Add custom option at end
        const customOption = document.createElement('option');
        customOption.value = 'custom';
        customOption.textContent = 'Custom Contact...';
        elements.contactSelect.appendChild(customOption);
    }

    function setupEventListeners() {
        elements.themeToggle.addEventListener('click', toggleTheme);
        elements.achievementMenuToggle.addEventListener('click', toggleAchievementMenu);
        elements.closeAchievementMenu.addEventListener('click', toggleAchievementMenu);
        
        elements.contactSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            elements.customContactContainer.classList.toggle('hidden', val !== 'custom');
            elements.startCallBtn.disabled = !val;
        });

        elements.startCallBtn.addEventListener('click', startCall);
        elements.sendBtn.addEventListener('click', handleSendMessage);
        elements.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSendMessage();
        });
        elements.hangUpBtn.addEventListener('click', () => endCall('You hung up.'));
        elements.newCallBtn.addEventListener('click', resetToHome);
    }

    // --- Theme Logic ---
    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    }

    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // --- Achievement Logic ---
    function loadAchievements() {
        const saved = JSON.parse(localStorage.getItem('achievements') || '{}');
        Object.keys(endings).forEach(key => {
            if (saved[key]) endings[key].achieved = true;
        });
        updateAchievementList();
    }

    function saveAchievement(id) {
        if (endings[id] && !endings[id].achieved) {
            endings[id].achieved = true;
            const saved = JSON.parse(localStorage.getItem('achievements') || '{}');
            saved[id] = true;
            localStorage.setItem('achievements', JSON.stringify(saved));
            showAchievementPopup(endings[id]);
            updateAchievementList();
        }
    }

    function updateAchievementList() {
        elements.achievementList.innerHTML = '';
        Object.entries(endings).forEach(([id, data]) => {
            const li = document.createElement('li');
            li.className = data.achieved ? 'unlocked' : 'locked';
            li.innerHTML = `
                <span class="achievement-icon">${data.achieved ? '🏆' : '🔒'}</span>
                <strong>${data.title}</strong><br>
                <small>${data.description}</small>
            `;
            elements.achievementList.appendChild(li);
        });
    }

    function showAchievementPopup(data) {
        elements.achievementPopup.innerHTML = `🏆 Unlocked: <strong>${data.title}</strong>`;
        elements.achievementPopup.style.display = 'block';
        setTimeout(() => {
            elements.achievementPopup.style.display = 'none';
        }, 3000);
    }

    function toggleAchievementMenu() {
        elements.achievementMenu.classList.toggle('hidden');
    }

    // --- Game Logic ---
    async function startCall() {
        const contactId = elements.contactSelect.value;
        let contactData = contacts[contactId];

        if (contactId === 'custom') {
            const customInput = elements.customContactInput.value.trim() || 'Anonymous';
            // Special case for dialing the forbidden number manually
            if (customInput === '111-111-111' || customInput === '111111111') {
                contactData = contacts['111111111'];
                saveAchievement('call-forbidden-number');
            } else {
                contactData = {
                    name: customInput,
                    personality: `You are ${customInput}. Be consistent with this role.`,
                    endings: {}
                };
            }
        } else if (contactId === '111-111-111' || contactId === '111111111') {
            contactData = contacts['111111111'];
            saveAchievement('call-forbidden-number');
        }

        // Final safety check
        if (!contactData) {
            console.error("Error: Contact data not found for", contactId);
            resetToHome();
            return;
        }

        currentCall = {
            contactId,
            contactData,
            history: [],
            startTime: Date.now(),
            isActive: true,
            annoyance: 0
        };

        // UI Transitions
        elements.introScreen.classList.add('hidden');
        elements.callScreen.classList.remove('hidden');
        elements.hangUpBtn.classList.remove('hidden');
        elements.timer.classList.remove('hidden');
        elements.callStatus.textContent = `Ringing...`;
        elements.conversation.innerHTML = '';
        
        // Play Ringing Sound
        const ringAudio = new Audio('ring.mp3');
        ringAudio.loop = true;
        ringAudio.play().catch(e => console.log("Audio play blocked", e));

        setTimeout(async () => {
            if (currentCall.isActive) {
                ringAudio.pause();
                const pickupAudio = new Audio('pickup.mp3');
                pickupAudio.play().catch(e => console.log("Audio play blocked", e));
                
                elements.callStatus.textContent = 'In Call';
                addMessage('system', 'Connected');
                startTimer();
                await generateInitialGreeting();
            }
        }, 3000);
    }

    async function generateInitialGreeting() {
        if (!currentCall.isActive) return;
        
        showTypingIndicator();
        
        try {
            const systemPrompt = `
                ${currentCall.contactData.personality}
                
                The phone just rang and you have just picked it up. 
                Provide a very brief, one-sentence greeting appropriate for your character to start the conversation.
                
                Respond in character. Then, include a JSON block at the end of your response with the following schema:
                {
                  "annoyanceIncrement": 0,
                  "triggeredEnding": null
                }
            `;

            const completion = await websim.chat.completions.create({
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: "(The phone rings...)" }
                ],
            });

            if (!completion || !completion.content) {
                throw new Error("Invalid response from AI service");
            }

            await handleAIResponse(completion.content);
        } catch (error) {
            removeTypingIndicator();
            console.error("Greeting Error:", error);
            addMessage('system', 'Error: ' + (error.message || 'Connection lost.'));
        }
    }

    function startTimer() {
        let seconds = 0;
        elements.timer.textContent = '00:00';
        currentCall.timerInterval = setInterval(() => {
            seconds++;
            const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
            const secs = (seconds % 60).toString().padStart(2, '0');
            elements.timer.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    function stopTimer() {
        clearInterval(currentCall.timerInterval);
    }

    function addMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender === 'user' ? 'user-message' : sender === 'ai' ? 'response-message' : 'system-message'}`;
        msgDiv.textContent = text;
        elements.conversation.appendChild(msgDiv);
        elements.conversation.parentElement.scrollTop = elements.conversation.parentElement.scrollHeight;
    }

    async function handleSendMessage() {
        const text = elements.userInput.value.trim();
        if (!text || !currentCall.isActive) return;

        elements.userInput.value = '';
        addMessage('user', text);
        currentCall.history.push({ role: 'user', content: text });

        showTypingIndicator();

        try {
            const systemPrompt = `
                ${currentCall.contactData.personality}
                
                Current Annoyance Level: ${currentCall.annoyance}/100.
                
                Analyze the conversation for these specific outcomes:
                ${Object.entries(currentCall.contactData.endings || {}).map(([id, desc]) => `- ${id}: ${desc}`).join('\n')}
                
                Respond in character. Then, include a JSON block at the end of your response with the following schema:
                {
                  "annoyanceIncrement": number (how much the user annoyed you with this message),
                  "triggeredEnding": string | null (id of the ending if achieved, else null)
                }
            `;

            const completion = await websim.chat.completions.create({
                messages: [
                    { role: "system", content: systemPrompt },
                    ...currentCall.history.slice(-10)
                ],
            });

            if (!completion || !completion.content) {
                throw new Error("Invalid response from AI service");
            }

            await handleAIResponse(completion.content);
        } catch (error) {
            removeTypingIndicator();
            console.error("Chat Error:", error);
            addMessage('system', 'Error: ' + (error.message || 'Connection lost.'));
        }
    }

    async function handleAIResponse(responseText) {
        removeTypingIndicator();
        
        if (!responseText) return; // Ignore empty responses

        // Extract JSON
        let cleanResponse = responseText;
        let metadata = { annoyanceIncrement: 0, triggeredEnding: null };
        
        try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                metadata = JSON.parse(jsonMatch[0]);
                cleanResponse = responseText.replace(jsonMatch[0], '').trim();
            }
        } catch (e) {
            console.warn("Failed to parse AI metadata, proceeding with raw text", e);
            // If parsing failed, treat the whole thing as response to be safe
            cleanResponse = responseText;
        }

        if (cleanResponse) {
            addMessage('ai', cleanResponse);
            currentCall.history.push({ role: 'assistant', content: cleanResponse });

            // TTS Integration
            if (currentCall.isActive) {
                try {
                    const voice = currentCall.contactData.voice || 'en-male';
                    const ttsResult = await websim.textToSpeech({
                        text: cleanResponse,
                        voice: voice
                    });
                    const audio = new Audio(ttsResult.url);
                    audio.play().catch(e => console.log("Audio autoplay blocked", e));
                } catch (ttsError) {
                    console.error("TTS failed:", ttsError);
                }
            }
        }
        
        if (metadata) {
            currentCall.annoyance = Math.min(100, Math.max(0, currentCall.annoyance + (metadata.annoyanceIncrement || 0)));

            if (metadata.triggeredEnding) {
                saveAchievement(metadata.triggeredEnding);
                setTimeout(() => endCall(metadata.triggeredEnding), 2500);
            } else if (currentCall.annoyance >= 100) {
                setTimeout(() => endCall('They got too annoyed and hung up on you.'), 1500);
            }
        }
    }

    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'typing-indicator';
        indicator.className = 'typing-indicator';
        indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
        elements.conversation.appendChild(indicator);
        elements.conversation.parentElement.scrollTop = elements.conversation.parentElement.scrollHeight;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
    }

    function endCall(reasonIdOrText) {
        if (!currentCall.isActive) return;
        currentCall.isActive = false;
        stopTimer();

        let title = "Call Ended";
        let summary = reasonIdOrText;

        if (endings[reasonIdOrText]) {
            title = endings[reasonIdOrText].title;
            summary = endings[reasonIdOrText].description;
        }

        elements.endReason.textContent = title;
        elements.callSummary.textContent = summary;
        elements.callDuration.textContent = `Duration: ${elements.timer.textContent}`;
        elements.annoyanceLevel.textContent = `Final Annoyance: ${currentCall.annoyance}%`;

        elements.callScreen.classList.add('hidden');
        elements.hangUpBtn.classList.add('hidden');
        elements.timer.classList.add('hidden');
        elements.endScreen.classList.remove('hidden');
        elements.callStatus.textContent = 'Disconnected';
    }

    function resetToHome() {
        elements.endScreen.classList.add('hidden');
        elements.introScreen.classList.remove('hidden');
        elements.callStatus.textContent = 'Ready to Call';
        elements.contactSelect.value = '';
        elements.startCallBtn.disabled = true;
        elements.customContactContainer.classList.add('hidden');
        elements.customContactInput.value = '';
    }

    function showNotification() {
        elements.notificationBanner.classList.remove('hidden');
        setTimeout(() => {
            elements.notificationBanner.classList.add('slide-up');
            setTimeout(() => elements.notificationBanner.classList.add('hidden'), 500);
        }, 5000);
    }

    init();
});