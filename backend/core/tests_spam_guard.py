from django.core.cache import cache
from django.test import SimpleTestCase, TestCase

from apps.home.models import ContactMessage, SellCar, Subscriber
from apps.inventory.models import InventoryQuote
from core.spam_guard import looks_random, spam_reason

# Name and message pairs from the bot messages the live site received in Nov-Dec 2026.
BOT_TEXT = [
    ("osEeSjXSJhABJjfauEIS", "fYDuRkbEaduzJHAehZtQ"),
    ("viRRDDOVfCwmyVkPzNlgGe", "vxelHbgxhafPUjnLYOU"),
    ("YsnsivILDtDeTIHrCD", "RvyUpehwqhjhqpCIHGdaYM"),
    ("GsXFzSVARpMxSNIQ", "QoZTWHcYNIEdrAFrvTHTF"),
    ("HQYAUNuhZJdVxXVb", "SBRqwWlvHiFEiFaLPuqlz"),
    ("rropFucgCiDGwwRNGy", "pXSURYUrBOsIxKEEfu"),
    ("eMidoFHWARhKFTyAdRWd", "NwFRQmXOZgriGGhhlgu"),
    ("KVcPjmJiugBqzgoj", "ihtYLoATgRyNmgVsGPj"),
    ("jIgtJYZBHknZXkpHHJRbQIB", "gBXDGQhWOhEQdbhWwdEYojC"),
]
PEOPLE_TEXT = [
    "Rahim Khan", "MdAbdurRahmanKhan", "MOHAMMAD ASIF MAHMUD", "abdurrahmanchowdhury",
    "তানভীর আহমেদ", "Mercedes-Benz G 580", "BMW X5 xDrive40i", "TOYOTA LandCruiser250",
    "Price koto? ami kal showroom e ashte chai", "https://dreamcarhouse.com/cars/bmw-x7-2022",
    "", None,
]


class SpamReasonTests(SimpleTestCase):
    def reason(self, **data):
        return spam_reason(data, ("name", "enquiry"))

    def test_every_real_bot_message_is_caught(self):
        for name, text in BOT_TEXT:
            with self.subTest(name=name):
                self.assertEqual(self.reason(name=name, enquiry=text), "random_text")

    def test_people_text_is_not_random(self):
        for text in PEOPLE_TEXT:
            with self.subTest(text=text):
                self.assertFalse(looks_random(text))

    def test_one_sign_alone_is_not_enough(self):
        self.assertIsNone(self.reason(name=BOT_TEXT[0][0], enquiry="Is the BMW X7 available?"))
        self.assertIsNone(self.reason(name="Rahim", enquiry="Hi", email="a.b.c.d.e@gmail.com"))

    def test_random_name_with_dotted_gmail_is_caught(self):
        self.assertEqual(
            self.reason(name=BOT_TEXT[2][0], email="d.i.bica.m.u.s.op.432@gmail.com"), "random_text"
        )

    def test_trap_and_timer(self):
        ok = {"name": "Rahim Khan", "enquiry": "Hello"}
        self.assertEqual(self.reason(**ok, subject_line="x"), "trap")
        self.assertEqual(self.reason(**ok, form_ms=300), "too_fast")
        self.assertEqual(self.reason(**ok, form_ms="300"), "too_fast")
        for value in (2000, "45000", None, "", "abc", -5):
            with self.subTest(value=value):
                self.assertIsNone(self.reason(**ok, subject_line="", form_ms=value))


class PublicFormSpamTests(TestCase):
    CONTACT = {
        "name": "Rahim Khan", "phone": "01711223344", "enquiry": "Is the BMW X7 available?",
        "topic": "BUYING", "preferred_contact": "WHATSAPP",
    }
    SELL = {
        "name": "Rahim Khan", "phone": "01711223344", "car_name": "BMW", "car_model": "X5",
        "car_year": "2020", "mileage": "12000",
    }

    def setUp(self):
        cache.clear()
        self.addCleanup(cache.clear)

    def post(self, path, data, **extra):
        return self.client.post(path, data, content_type="application/json", **extra)

    def test_contact_accepts_people_and_refuses_bots(self):
        url = "/api/v1/home/contact/"
        res = self.post(url, {**self.CONTACT, "subject_line": "", "form_ms": 30000})
        self.assertEqual(res.status_code, 201, res.content)
        for extra in ({"subject_line": "x"}, {"form_ms": 100}, {"name": BOT_TEXT[0][0], "enquiry": BOT_TEXT[0][1]}):
            res = self.post(url, {**self.CONTACT, **extra})
            self.assertEqual(res.status_code, 400)
            self.assertIn("WhatsApp", res.json()["message"])
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_older_open_page_without_guard_fields_still_works(self):
        self.assertEqual(self.post("/api/v1/home/contact/", self.CONTACT).status_code, 201)

    def test_retry_with_other_timer_is_the_same_enquiry(self):
        for ms in (5000, 9000):
            res = self.post("/api/v1/home/contact/", {**self.CONTACT, "form_ms": ms}, HTTP_IDEMPOTENCY_KEY="k1")
            self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_sell_form(self):
        url = "/api/v1/home/sell-car/"
        res = self.client.post(url, {**self.SELL, "subject_line": "", "form_ms": "30000"})
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(self.client.post(url, {**self.SELL, "subject_line": "x"}).status_code, 400)
        self.assertEqual(SellCar.objects.count(), 1)

    def test_quote_and_subscriber_refuse_the_trap(self):
        quote = {"name": "Rahim", "email": "r@example.com", "phone": "01711223344", "car": 1, "subject_line": "x"}
        self.assertEqual(self.post("/api/v1/inventory/quote/", quote).status_code, 400)
        self.assertEqual(InventoryQuote.objects.count(), 0)
        url = "/api/v1/home/subscribers/"
        self.assertEqual(self.post(url, {"email": "a@example.com", "subject_line": "x"}).status_code, 400)
        self.assertEqual(self.post(url, {"email": "a@example.com"}).status_code, 201)
        self.assertEqual(Subscriber.objects.count(), 1)

    def test_rate_limit_is_per_visitor(self):
        url = "/api/v1/home/sell-car/"
        codes = [self.client.post(url, self.SELL, REMOTE_ADDR="203.0.113.5").status_code for _ in range(11)]
        self.assertEqual(codes, [201] * 10 + [429])
        self.assertEqual(self.client.post(url, self.SELL, REMOTE_ADDR="203.0.113.6").status_code, 201)
