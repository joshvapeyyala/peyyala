// SAMPLE inbox (fictional people), copied from design 25. Step 7 of
// docs/plans/admin/00-overview.md replaces it with the database.
// Form subject = what they typed, or "<topic>: <first words>" if blank.
import type { Conversation } from "../types";

export const sampleConversations: Conversation[] = [
  {
    id: "c1", via: "form", subject: "Booking app for our clinics", name: "Priya Raman", email: "priya@example.com", color: "#275DF5", topic: "app",
    unread: true, starred: true, template: "Clay", page: "Say hi! form", firstSeen: "Today, 10:24", status: "new",
    location: "Hyderabad, India", tz: "Asia/Kolkata", source: "LinkedIn", device: "Phone · Chrome", timeline: "Next month", note: "",
    msgs: [
      { from: "them", day: "Today", time: "10:24", form: true,
        text: "Hi Joshva, I run two physiotherapy clinics in Hyderabad. We take bookings over WhatsApp and it's getting messy.\n\nCould you build a simple booking app where patients pick a slot and we see the day's list?" },
      { from: "them", time: "10:26", text: "We'd like to start next month if possible." },
    ],
  },
  {
    id: "c2", via: "form", subject: "Slow Next.js store on phones", name: "Arjun Mehta", email: "arjun@example.com", color: "#E8590C", topic: "fix",
    unread: true, template: "Clean", page: "Say hi! form", firstSeen: "Today, 09:02", status: "new",
    location: "Pune, India", tz: "Asia/Kolkata", source: "Google search", device: "Desktop · Edge", note: "",
    msgs: [
      { from: "them", day: "Today", time: "09:02", form: true,
        text: "Our Next.js store takes 6+ seconds to load on phones. Is this something you can look at? Happy to share access." },
    ],
  },
  {
    id: "c3", via: "form", subject: "Volunteer sign-up portal", name: "Sarah Collins", email: "sarah@example.com", color: "#1E7B4C", topic: "app",
    template: "Clay", page: "Say hi! form", firstSeen: "Yesterday, 16:40", status: "talks",
    location: "London, United Kingdom", tz: "Europe/London", source: "Direct", device: "Desktop · Safari", timeline: "Within 2 months",
    note: "NGO, ~200 sign-ups a month. Needs approval emails. Send a quote by Friday.",
    msgs: [
      { from: "them", day: "Yesterday", time: "16:40", form: true,
        text: "Hello! We're a small NGO and need a volunteer sign-up portal with an admin to approve people." },
      { from: "me", time: "18:05", status: "delivered",
        text: "Hi Sarah, happy to help. Roughly how many volunteers sign up each month, and do you need emails sent when someone is approved?" },
      { from: "them", day: "Today", time: "08:15", via: "email",
        text: "Around 200 a month, and yes, an email on approval would be great. Our current sign-up sheet is attached so you can see the fields.",
        atts: [{ name: "volunteer-signups.xlsx", size: "48 KB" }],
        quoted: "On Wed, 3 Dec, hello@peyyala.com wrote:\n> Hi Sarah, happy to help. Roughly how many volunteers sign up each month…" },
    ],
  },
  {
    id: "c4", via: "form", subject: "Love the clay blocks!", name: "Kiran Das", email: "kiran@example.com", color: "#5B32B4", topic: "hi",
    template: "Clay", page: "Say hi! form", firstSeen: "Mon, 21:10", status: "replied",
    location: "Bengaluru, India", tz: "Asia/Kolkata", source: "GitHub", device: "Phone · Safari", note: "",
    msgs: [
      { from: "them", day: "Monday", time: "21:10", form: true, text: "Just wanted to say the clay blocks on your site are adorable. Great work!" },
      { from: "me", time: "21:32", status: "bounced", bounce: "Their mail server says the address doesn't exist.", text: "Thank you, that made my day! 😊" },
    ],
  },
  {
    id: "c5", via: "form", subject: "3-month contract from January", name: "Neha Gupta", email: "neha@example.com", color: "#B3261E", topic: "hiring",
    archived: true, template: "Clean", page: "Say hi! form", firstSeen: "28 Nov", status: "closed",
    location: "Gurugram, India", tz: "Asia/Kolkata", source: "LinkedIn", device: "Desktop · Chrome", timeline: "From January",
    note: "Booked until Feb. Follow up in mid-January.",
    msgs: [
      { from: "them", day: "28 Nov", time: "11:00", form: true, text: "We're looking for a freelance full-stack developer for a 3-month contract. Are you available from January?" },
      { from: "me", time: "14:20", status: "delivered", text: "Hi Neha, thanks for thinking of me. I'm booked until February, but I'd be glad to talk after that." },
    ],
  },
  {
    id: "c8", via: "email", subject: "Website for our second clinic", name: "Priya Raman", email: "priya@example.com", color: "#275DF5", topic: null,
    firstSeen: "28 Nov", status: "replied", offset: 330, note: "Small site, 4 pages. Quoted after the booking app.",
    msgs: [
      { from: "them", day: "28 Nov", time: "09:15", via: "email",
        text: "Hi Joshva,\n\nWe're opening a second clinic in Secunderabad in January. Would you also make a simple website for it? Just address, timings, doctors and a map.\n\nPriya" },
      { from: "me", time: "12:40", status: "delivered", text: "Hi Priya, yes, happy to. A 4-page site like that is quick. I'll send a quote along with the booking app one." },
    ],
  },
  {
    id: "c6", via: "email", subject: "Quote for a clinic app redesign", name: "Rahul Verma", email: "rahul@example.com", color: "#0E7490", topic: null,
    unread: true, firstSeen: "Today, 11:40", status: "new", offset: 330, note: "",
    msgs: [
      { from: "them", day: "Today", time: "11:40", via: "email",
        text: "Hi Joshva,\n\nA friend shared your site. We have an old clinic app (PHP) that our staff find hard to use. Could you quote for a redesign and rebuild?\n\nI've attached our requirements and a screenshot of the current app.\n\nThanks,\nRahul",
        atts: [{ name: "requirements.pdf", size: "240 KB" }, { name: "current-app.png", size: "1.2 MB" }] },
    ],
  },
  {
    id: "c7", via: "email", subject: "Rank #1 on Google in 7 days!!! Limited offer", name: "Growth Hacks Agency", email: "offers@promo.example", color: "#A3A7B8", topic: null,
    spam: true, firstSeen: "Today, 06:12", status: "new", offset: -300, note: "",
    msgs: [
      { from: "them", day: "Today", time: "06:12", via: "email",
        text: "Dear Website Owner, we guarantee #1 ranking on Google in 7 days. Reply now for 90% OFF. Click here to claim." },
    ],
  },
];
