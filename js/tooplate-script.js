function calculateHeight(img, originalWidth, originalHeight) {
    const minHeight = 400;
    let imgHeight = img.width() * originalHeight / originalWidth;
    imgHeight = imgHeight < minHeight ? minHeight : imgHeight;
    return imgHeight;
}

function resizeParallaxes() {
    const parallax1 = $('#parallax-1');
    const parallax2 = $('#parallax-2');
    const newHeight1 = calculateHeight(parallax1, 1800, 690);
    const newHeight2 = calculateHeight(parallax2, 1800, 590);
    parallax1.css('min-height', newHeight1 + 'px');
    parallax2.css('min-height', newHeight2 + 'px');
}

$(document).ready(function () {
    resizeParallaxes();

    $(window).resize(function () {
        resizeParallaxes();
    });

    // Star rating functionality
    $('.tm-star-rating i').on('mouseover', function() {
        var onStar = parseInt($(this).data('value'), 10);
        $(this).parent().children('i').each(function(e) {
            if (e < onStar) {
                $(this).addClass('hovered');
            } else {
                $(this).removeClass('hovered');
            }
        });
    }).on('mouseout', function() {
        $(this).parent().children('i').each(function(e) {
            $(this).removeClass('hovered');
        });
    });

    $('.tm-star-rating i').on('click', function() {
        var onStar = parseInt($(this).data('value'), 10);
        var stars = $(this).parent().children('i');
        
        for (var i = 0; i < stars.length; i++) {
            $(stars[i]).removeClass('selected');
        }
        
        for (var i = 0; i < onStar; i++) {
            $(stars[i]).addClass('selected');
        }

        // Review Modal Logic
        var modal = $('#tmReviewModal');
        var modalTitle = modal.find('.modal-title');
        var modalBody = modal.find('.modal-body');

        if (onStar === 5) {
            modalTitle.text('Thank You!');
            modalBody.html(
                '<div class="text-center">' +
                    '<i class="fas fa-heart fa-4x text-danger mb-4"></i>' +
                    '<p class="mb-4">We are thrilled you had a great experience! Please help us by sharing your review on Google.</p>' +
                    '<a href="https://maps.google.com/?q=CoolBreeze+HVAC" target="_blank" class="btn btn-light btn-lg" style="font-size: 1.6rem; border: 1px solid #ddd;">' +
                        '<i class="fab fa-google mr-2"></i> Rate us on ' +
                        '<span style="font-weight: bold;">' +
                            '<span style="color: #4285F4">G</span>' +
                            '<span style="color: #DB4437">o</span>' +
                            '<span style="color: #F4B400">o</span>' +
                            '<span style="color: #4285F4">g</span>' +
                            '<span style="color: #0F9D58">l</span>' +
                            '<span style="color: #DB4437">e</span>' +
                        '</span>' +
                    '</a>' +
                '</div>'
            );
        } else {
            modalTitle.text('How Can We Improve?');
            modalBody.html(
                '<div class="text-center mb-4">' +
                    '<i class="fas fa-tools fa-4x text-secondary mb-3"></i>' +
                    '<p>We\'re sorry to hear that. Please tell us what we can do better.</p>' +
                '</div>' +
                '<form id="review-feedback-form">' +
                    '<div class="form-group">' +
                        '<textarea class="form-control" rows="4" placeholder="Your Feedback" required></textarea>' +
                    '</div>' +
                    '<button type="submit" class="btn btn-primary btn-block">Send Feedback</button>' +
                '</form>'
            );
            
            // Handle form submission
            setTimeout(function() {
                $('#review-feedback-form').on('submit', function(e) {
                    e.preventDefault();
                    alert('Thank you for your feedback!');
                    modal.modal('hide');
                });
            }, 100);
        }

        modal.modal('show');
    });

    // Back to Top
    $('#btn-back-to-top').on('click', function(e) {
        e.preventDefault();
        $('html, body').animate({scrollTop:0}, '300');
    });

    // Chatbot Logic
    const chatBtn = $('#tm-chatbot-btn');
    const chatWindow = $('#tm-chatbot-window');
    const chatBody = $('.tm-chat-body');
    const chatInput = $('.tm-chat-input');
    const chatSend = $('.tm-chat-send');
    const closeChat = $('#tm-chat-close');

    let chatState = 'init';
    let leadData = {};

    chatBtn.on('click', function() {
        chatWindow.fadeToggle();
        if(chatBody.children().length === 0) {
            botReply("Hi there! Welcome to CoolBreeze HVAC. How can I help you today?");
            showOptions(['Get a Quote', 'Book Appointment', 'Services Info', 'Emergency']);
        }
    });

    closeChat.on('click', function() {
        chatWindow.fadeOut();
    });

    chatSend.on('click', sendMessage);
    chatInput.on('keypress', function(e) {
        if(e.which == 13) sendMessage();
    });

    function sendMessage() {
        const text = chatInput.val().trim();
        if(text === "") return;
        
        appendMessage(text, 'user');
        chatInput.val('');
        processUserMessage(text);
    }

    function appendMessage(text, sender) {
        const className = sender === 'bot' ? 'tm-msg-bot' : 'tm-msg-user';
        const msgDiv = $('<div class="tm-msg ' + className + '"></div>').text(text);
        chatBody.append(msgDiv);
        chatBody.append('<div style="clear:both"></div>');
        chatBody.scrollTop(chatBody[0].scrollHeight);
    }

    function botReply(text) {
        setTimeout(function() {
            appendMessage(text, 'bot');
        }, 500);
    }

    function showOptions(options) {
        setTimeout(function() {
            const optionsDiv = $('<div class="tm-chat-options tm-msg-bot"></div>');
            options.forEach(opt => {
                const btn = $('<button></button>').text(opt);
                btn.click(function() {
                    appendMessage(opt, 'user');
                    processUserMessage(opt);
                });
                optionsDiv.append(btn);
            });
            chatBody.append(optionsDiv);
            chatBody.append('<div style="clear:both"></div>');
            chatBody.scrollTop(chatBody[0].scrollHeight);
        }, 600);
    }

    function processUserMessage(text) {
        const lowerText = text.toLowerCase();

        // Keywords for inference
        const keywords = {
            quote: ['quote', 'price', 'cost', 'estimate', 'rate', 'cheap', 'expensive', 'money', 'value'],
            book: ['book', 'appointment', 'schedule', 'visit', 'time', 'date', 'reservation', 'calendar', 'slot'],
            emergency: ['emergency', 'urgent', 'broken', 'leak', 'fail', 'help', 'immediately', 'now', 'critical', 'fast'],
            service: ['service', 'maintenance', 'repair', 'install', 'ac', 'heating', 'cooling', 'hvac', 'boiler', 'furnace', 'fix'],
            location: ['location', 'area', 'cover', 'where', 'address', 'map', 'london', 'near'],
            greeting: ['hi', 'hello', 'hey', 'greetings', 'morning', 'afternoon', 'evening', 'yo']
        };

        // Lead Capture Flow
        if (chatState === 'collect_name') {
            leadData.name = text;
            chatState = 'collect_email';
            botReply("Nice to meet you, " + text + ". What is your email address?");
            return;
        }
        if (chatState === 'collect_email') {
            leadData.email = text;
            chatState = 'collect_phone';
            botReply("Thanks. Lastly, what is your phone number?");
            return;
        }
        if (chatState === 'collect_phone') {
            leadData.phone = text;
            chatState = 'init';
            botReply("Perfect. We've received your details and a specialist will contact you shortly.");
            
            // Send to Google Sheet
            const formData = {
                type: "chatbot_lead",
                name: leadData.name,
                email: leadData.email,
                phone: leadData.phone,
                message: "Lead captured via Chatbot"
            };

            fetch("https://script.google.com/macros/s/AKfycbz-h08TseK40N4RfG8l6wPz7aNHginNnLQX7XApgKGVpHYB8MKkzgwm013ZfhKDtTK7rQ/exec", {
                method: "POST",
                headers: { "Content-Type": "text/plain" },
                body: JSON.stringify(formData)
            });

            return;
        }

        // Main Logic
        if (keywords.quote.some(k => lowerText.includes(k))) {
            chatState = 'collect_name';
            botReply("I can help with a quote. First, may I have your name?");
        } else if (keywords.book.some(k => lowerText.includes(k))) {
            botReply("You can book an appointment directly through our booking page.");
            setTimeout(() => {
                chatBody.append('<div class="tm-msg tm-msg-bot"><a href="booking.html" style="color:#0099FF; font-weight:bold;">Click here to Book Now</a></div><div style="clear:both"></div>');
                chatBody.scrollTop(chatBody[0].scrollHeight);
            }, 600);
        } else if (keywords.emergency.some(k => lowerText.includes(k))) {
            botReply("For emergencies, please call our 24/7 hotline immediately: 555-0123.");
        } else if (keywords.service.some(k => lowerText.includes(k))) {
            botReply("We offer AC installation, heating repair, and seasonal maintenance. Would you like to know more about a specific service?");
        } else if (keywords.location.some(k => lowerText.includes(k))) {
            botReply("We cover Greater London and surrounding Home Counties.");
        } else if (keywords.greeting.some(k => lowerText.includes(k))) {
            botReply("Hello! How can I assist you with your HVAC needs today?");
        } else {
            botReply("I'm not sure I understand. Would you like to speak to a human?");
            showOptions(['Get a Quote', 'Book Appointment', 'Services Info']);
        }
    }
});