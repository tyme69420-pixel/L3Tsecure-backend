require("dotenv").config();
const express = require("express");
const axios = require("axios");
const app = express();

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = "https://L3T.onrender.com/auth/callback";

app.get("/", (req, res) => {
    res.send('<a href="/login">Sign in with Microsoft</a>');
});

app.get("/login", (req, res) => {
    const authUrl =
        `https://login.microsoftonline.com/common/oauth2/v2.0/authorize` +
        `?client_id=${CLIENT_ID}` +
        `&response_type=code` +
        `&redirect_uri=${REDIRECT_URI}` +
        `&scope=User.Read`;

    res.redirect(authUrl);
});

app.get("/auth/callback", async (req, res) => {
    const code = req.query.code;

    const tokenResponse = await axios.post(
        "https://login.microsoftonline.com/common/oauth2/v2.0/token",
        new URLSearchParams({
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            code: code,
            redirect_uri: REDIRECT_URI,
            grant_type: "authorization_code"
        })
    );

    const accessToken = tokenResponse.data.access_token;

    const userResponse = await axios.get(
        "https://graph.microsoft.com/v1.0/me",
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );

    const username = userResponse.data.displayName;

    res.send(`<h1>Welcome ${username}</h1>`);
});

app.listen(process.env.PORT || 3000, () => {
    console.log("Server running");
});
