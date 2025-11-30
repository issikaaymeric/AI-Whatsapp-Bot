// Import necessary modules or libraries

// Loading environment variables from .env file
require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require('@google/generative-ai');

//  Creating a new WhatsApp client instance with local authentication

const generativeAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer:{
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-extensions'
        ]
    },

    webVersionCache: {
        type: 'local',
    },

    syncSelf: true
});

// Initializing Generative AI model
const model = generativeAI.getGenerativeModel({ model: 'gemini' });

// Function to generate response from AI model and reply to user

async function generate(prompt, message) {

    const result = await model.generateContent(prompt);
    // const response = await result.response;
    const text = result.response.text();

    await message.reply(text); // Replying to the user with the generated text
}

// Event listener for QR code generation
client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
});

// Event listeners for various client events
client.on('authenticated', () => {
    console.log('Authenticated successfully!');
});
// Event listener for client readiness
client.on('ready', () => {
    console.log('WhatsApp client is ready!');
});
// Event listener for client disconnection
client.on('disconnected', () => {
    console.log('WhatsApp client was disconnected!');
});
// Event listener for authentication failure
client.on('authentication_failure', msg => {
    console.error('Authentication failure:', msg);
});

// Event listener for received messages
client.on('message', async message => {
    console.log('Received message:', message.body);

    try{
        await message.reply("Hello! I am your AI bot. How can I assist you today?");
        console.log('Message sent')
    } catch (error){
        console.error('Error sending message:', error);
    }
});

// Event listener for incoming messages

client.on('message', async message => {
    if (message.body.includes('.bot') ) {

        var query;
        const regxmatch = message.body.match(/\.bot (.+)/);
// Extracting the query from the message
        if (regxmatch) {
            query = regxmatch[1];

        }

        else{
            console.log("No query found");
            query = "Hello";
        }

        await generate(query, message);
    }
});

// Initializing the WhatsApp client

client.initialize();