// Merchant names suggest categories only. Never infer a bonus or MCC.
const patterns=[
 ["international",/\b(international|overseas|foreign|forex)\b/],
 ["grocery",/\b(grocer(y|ies)|blinkit|zepto|instamart|big ?basket|dmart|amazon fresh|jiomart)\b/],
 ["dining",/\b(restaurant(s)?|dinner|dining|lunch|cafe|food|eazydiner|dineout|starbucks|domino'?s)\b/],
 ["flights",/\b(flights?|airlines?|indigo|air india|spicejet|akasa|airfare)\b/],
 ["hotels",/\b(hotels?|stay|marriott|hilton|taj|itc|airbnb|oyo)\b/],
 ["dining",/\b(swiggy|zomato)\b/],
 ["travel",/\b(uber|ola|rapido|irctc|train|metro|travel|makemytrip|cleartrip|yatra|redbus)\b/],
 ["general",/\b(amazon|flipkart|myntra|ajio|nykaa|meesho|shopping)\b/]
];
export function merchantChoice(merchant){
 const text=String(merchant||"").trim().toLowerCase().replace(/\s+/g," ");
 const category=patterns.find(([,pattern])=>pattern.test(text))?.[0];
 const method=/\bmakemytrip\b/.test(text)?"mmt":/\b(amazon|flipkart|myntra|ajio|nykaa|meesho)\b/.test(text)?"online":null;
 return {category,method};
}
