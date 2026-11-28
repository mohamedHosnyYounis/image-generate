const themeToggle = document.querySelector(".theme-toggle");
const promptInput = document.querySelector(".prompt-input");
const promptForm = document.querySelector(".prompt-form")
const promptBtn = document.querySelector(".prompt-btn");
const modelSelect = document.getElementById("model-select");
const countSelect = document.getElementById("count-select");
const ratioSelect = document.getElementById("ratio-select");
const gridGallery = document.querySelector(".gallery-grid");


const API_KEY = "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"


const examplePrompts = [
  "Enchanted glowing forest at night bioluminescent flora tiny fairy cottages inside massive colorful mushrooms volumetric light rays hyper detailed 8k resolution",
  "A vintage steampunk airship sailing through sea of golden clouds during a dramatic sunset brass gears glowing lanterns cinematic lighting ultra realistic",
  "Futuristic Mars habitat massive transparent glass domes with lush green botanical gardens set against towering red dust mountains sci fi atmosphere concept art",
  "A majestic ancient dragon sleeping peacefully atop a mountain of glowing gold coins hidden inside a dark crystal cave with amethyst geodes masterpiece",
  "Submerged Atlantis kingdom glowing coral palaces merpeople swimming through neon reefs shafts of sunlight piercing blue water highly detailed",
  "Surreal floating island suspended in the sky dramatic waterfalls cascading down into soft clouds ethereal atmosphere fantasy landscape",
  "Cozy witch wooden cottage in an autumn forest garden filled with glowing magic herbs and pumpkins smoke curling from chimney warm lighting",
  "A detailed humanoid robot standing in a sunlit art studio painting a vibrant canvas surrounded by oil paints brushes and colorful mess photorealistic",
  "Grand magical library with endless grand spiral staircases glowing books floating mid air celestial maps on the ceiling warm nostalgic glow",
  "Traditional Japanese shrine surrounded by blooming pink cherry blossoms paper lanterns glowing in foggy misty mountains serene rainy atmosphere",
  "Bustling cyberpunk night market on an alien planet neon signs in exotic scripts street food stalls flying vehicles in the rain Unreal Engine 5 render",
  "An old Victorian alchemy study brass telescope pointing at a starry window antique leather books glowing potion bottles on oak desk moody ambient light",
  "A surreal beach where the ocean reflects a giant nebula galaxy in the night sky glowing bioluminescent waves hitting dark sand ethereal concept art",
  "An ancient knight in glowing rune armor standing on a snowy mountain peak facing a massive storm dramatic cinematic lighting photorealistic",
  "A majestic marble city built entirely on top of cumulus clouds golden towers bridges between cloud platforms bright sunny day atmospheric",
  "A cozy coffee shop interior during a rainy night warm yellow string lights rainy glass window reflecting neon street lights cinematic atmosphere",
  "A frozen magical winter forest with crystal trees glowing blue ice spirits northern lights aurora borealis in the night sky highly detailed",
  "A miniature 3D isometric floating island tiny glass greenhouse with tiny garden cute style Blender 3D render soft clay lighting",
  "A solarpunk eco city in a lush oasis white curved architecture covered in vertical gardens solar panels clean waterfalls bright blue sky",
  "An ancient overgrown spaceship wreck deep inside a tropical jungle giant vines wrapping around metal hull rays of sunlight through trees"
];



(() => {
    const saveTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme:dark)").matches;
    const isDarkTheme = saveTheme === "dark" || (!saveTheme && systemPrefersDark);
    document.body.classList.toggle("dark-theme" , isDarkTheme);
    themeToggle.querySelector("i").className = isDarkTheme? "fa-solid fa-sun" : "fa-solid fa-moon";
})();

const toggleTheme = () => {
    const isDarkTheme = document.body.classList.toggle("dark-theme");
    localStorage.setItem("theme" , isDarkTheme? "dark" : "light")
    themeToggle.querySelector("i").className = isDarkTheme? "fa-solid fa-sun" : "fa-solid fa-moon";
}
const getImageDimensions = (aspectRatio , baseSize = 512) => {
    const [width , height] = aspectRatio.split("/").map(Number);
    const scaleFactor = baseSize / Math.sqrt(width * height);

    let calculatedWidth = Math.round(width * scaleFactor);
    let calculatedHeight = Math.round(height * scaleFactor);

    calculatedWidth = Math.floor(calculatedWidth / 16) * 16;
    calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

    return {width: calculatedWidth, height: calculatedHeight};

};
const updateImageCard = (imgIndex, imgUrl) => {
    const imgCard = document.getElementById(`img-card-${imgIndex}`);
    if(!imgCard) return;
    imgCard.classList.remove("loading");
    imgCard.innerHTML = `<img src="${imgUrl}" class="result-img" alt="">
              <div class="img-overlay">
                <a href="${imgUrl}" class="img-download-btn" download="${Date.now()}.png">
                  <i class="fa-solid fa-download"></i>
                </a>
              </div>`;
}


const generateImages = async (selectedModel, imageCount, aspectRatio, promptText) => {
    const MODEL_URL = "https://router.huggingface.co/nscale/v1/images/generations";
    const { width, height } = getImageDimensions(aspectRatio);

    const imagePromises = Array.from({ length: imageCount }, async (_, i) => {
        try {
            const response = await fetch(MODEL_URL, {
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                method: "POST",
                body: JSON.stringify({
                    prompt: promptText,          
                    model: selectedModel,        
                    response_format: "b64_json",
                    width: width,
                    height: height
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.error?.message || errorData?.error || "Failed to generate image");
            }

            const data = await response.json();
            const base64Image = data.data[0].b64_json;
            const imageUrl = `data:image/png;base64,${base64Image}`;

            updateImageCard(i, imageUrl);

        } catch (error) {
            console.error(`Error generating image ${i}:`, error);
            const imgCard = document.getElementById(`img-card-${i}`);
            if (imgCard) {
                imgCard.classList.replace("loading", "error");
                const statusText = imgCard.querySelector(".status-text");
                if (statusText) statusText.textContent = "Generation failed";
            }
        }
    });

    await Promise.allSettled(imagePromises);
};



const createImageCards = (selectedModel , imageCount , aspectRatio , promptText) => {
    gridGallery.innerHTML = ""
    for (let i=0 ; i<imageCount ; i++){
        gridGallery.innerHTML += `<div class="img-card loading" id="img-card-${i}" style="aspect-ratio: ${aspectRatio}">
              <div class="status-container">
                <div class="spinner"></div>
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p class="status-text">Generating...</p>
              </div>
            </div>`;
    }
     generateImages(selectedModel , imageCount , aspectRatio , promptText )
};

const handleFormSubmit = (e) => {
    e.preventDefault();
    const selectedModel = modelSelect.value;
    const imageCount = parseInt(countSelect.value) || 1;
    const aspectRatio = ratioSelect.value || "1/1";
    const promptText = promptInput.value.trim();
    createImageCards(selectedModel , imageCount , aspectRatio , promptText);
    
}

promptBtn.addEventListener("click" , () => {
    const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)]
    promptInput.value = prompt;
    promptInput.focus()
})
promptForm.addEventListener("submit" , handleFormSubmit)

themeToggle.addEventListener("click" , toggleTheme)