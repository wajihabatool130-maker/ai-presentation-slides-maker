const form = document.getElementById('presentationForm');
const slidesContainer = document.getElementById('slidesContainer');
const downloadBtn = document.getElementById('downloadScript');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('topic').value;
    const slidesCount = parseInt(document.getElementById('slides').value);
    const members = parseInt(document.getElementById('members').value) || 1;

    slidesContainer.innerHTML = '<p>Generating slides...</p>';
    downloadBtn.style.display = 'none';

    try {
        const slideContents = [];
        let scriptContent = '';

        for (let i = 1; i <= slidesCount; i++) {
            // Generate slide text
            const slideText = await generateSlideText(topic, i, slidesCount, members);
            slideContents.push(slideText);
            scriptContent += `Slide ${i}: ${slideText}\n\n`;
        }

        slidesContainer.innerHTML = '';
        slideContents.forEach((text, index) => {
            const slideDiv = document.createElement('div');
            slideDiv.classList.add('slide');
            slideDiv.innerHTML = `
                <h3>Slide ${index + 1}</h3>
                <p>${text}</p>
                <img src="https://source.unsplash.com/400x200/?${encodeURIComponent(topic)}" alt="Slide image">
            `;
            slidesContainer.appendChild(slideDiv);
        });

        // Prepare script download
        downloadBtn.style.display = 'block';
        downloadBtn.onclick = () => downloadScript(scriptContent);

    } catch (err) {
        slidesContainer.innerHTML = `<p>Error generating slides: ${err.message}</p>`;
    }
});

// Function to generate slide content using AI API
async function generateSlideText(topic, slideNumber, totalSlides, members) {
    const memberSlides = Math.ceil(totalSlides / members);
    const memberNumber = Math.ceil(slideNumber / memberSlides);

    // Replace this fetch call with your AI API endpoint (like OpenAI)
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_OPENAI_API_KEY'
        },
        body: JSON.stringify({
            model: 'gpt-4',
            messages: [
                { role: 'system', content: 'You are a helpful assistant that writes presentation slides.' },
                { role: 'user', content: `Write content for slide ${slideNumber} of ${totalSlides} on topic "${topic}" for member ${memberNumber}. Make it concise and informative.` }
            ],
            temperature: 0.7,
            max_tokens: 200
        })
    });
    const data = await response.json();
    return data.choices[0].message.content.trim();
}

function downloadScript(content) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presentation_script.txt';
    a.click();
    URL.revokeObjectURL(url);
}

