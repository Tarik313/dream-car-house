from django.db import migrations, models
import django.core.validators
import django.db.models.deletion
import core.utils


def seed_initial_new_arrivals(apps, schema_editor):
    NewArrivalSection = apps.get_model("home", "NewArrivalSection")
    NewArrivalItem = apps.get_model("home", "NewArrivalItem")

    section, _ = NewArrivalSection.objects.get_or_create(
        id=1,
        defaults={
            "heading": "New Arrival",
            "subtitle": "",
            "stats_number": "-",
            "stats_label": "New Arrivals",
            "archive_tag": "",
            "archive_description": "",
            "archive_cta_label": "See All New Arrivals",
            "archive_cta_url": "/new-arrivals",
            "is_active": True,
        },
    )

    if not NewArrivalItem.objects.filter(section=section).exists():
        NewArrivalItem.objects.create(
            section=section,
            card_type="hero",
            order=1,
            front_image_url="https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1600&q=85",
            title="Mercedes-Maybach S 680 Bi-Turbo V12",
            is_featured=True,
            is_active=True,
        )
        NewArrivalItem.objects.create(
            section=section,
            card_type="portrait",
            order=2,
            front_image_url="https://images.unsplash.com/photo-1631295868223-63265b40d9e4?auto=format&fit=crop&w=1200&q=95",
            title="Rolls-Royce Ghost Extended",
            is_featured=True,
            is_active=True,
        )


class Migration(migrations.Migration):

    dependencies = [
        ("home", "0045_visualchroniclessection_blank_footer"),
    ]

    operations = [
        migrations.CreateModel(
            name="NewArrivalSection",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("heading", models.CharField(default="New Arrival", max_length=200, verbose_name="Section Heading")),
                ("subtitle", models.TextField(blank=True, default="", verbose_name="Section Subtitle")),
                ("stats_number", models.CharField(blank=True, default="-", max_length=50, verbose_name="Stats Number Badge")),
                ("stats_label", models.CharField(blank=True, default="New Arrivals", max_length=100, verbose_name="Stats Label")),
                ("archive_tag", models.CharField(blank=True, default="", max_length=100, verbose_name="Footer Archive Tag")),
                ("archive_description", models.TextField(blank=True, default="", verbose_name="Footer Archive Description")),
                ("archive_cta_label", models.CharField(blank=True, default="See All New Arrivals", max_length=150, verbose_name="Footer CTA Label")),
                ("archive_cta_url", models.CharField(blank=True, default="/new-arrivals", max_length=255, verbose_name="Footer CTA Destination URL")),
                ("is_active", models.BooleanField(default=True, verbose_name="Is Active")),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "New Arrival Section",
                "verbose_name_plural": "New Arrival Section",
                "db_table": "tbl_new_arrival_section",
            },
        ),
        migrations.CreateModel(
            name="NewArrivalItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("card_type", models.CharField(blank=True, default="hero", max_length=20, verbose_name="Card Grid Layout Style")),
                ("order", models.PositiveIntegerField(default=1, verbose_name="Display Order")),
                (
                    "front_image",
                    models.FileField(
                        blank=True,
                        max_length=500,
                        null=True,
                        upload_to=core.utils.images_path_dir,
                        validators=[django.core.validators.FileExtensionValidator(["jpg", "jpeg", "png", "webp"])],
                        verbose_name="Front Media Image",
                    ),
                ),
                ("front_image_url", models.URLField(blank=True, default="", max_length=500, verbose_name="Remote Media Image URL")),
                ("front_alt", models.CharField(blank=True, default="", max_length=200, verbose_name="Front Image Alt Text")),
                ("front_badge", models.CharField(blank=True, default="", max_length=100, verbose_name="Front Floating Badge")),
                ("back_pill", models.CharField(blank=True, default="", max_length=100, verbose_name="Back Pill Badge")),
                ("back_number", models.CharField(blank=True, default="", max_length=10, verbose_name="Back Number")),
                ("title", models.CharField(max_length=200, verbose_name="Card Title")),
                ("description", models.TextField(blank=True, default="", verbose_name="Card Back Description")),
                ("specs", models.JSONField(blank=True, default=list, verbose_name="Card Specifications / Tags")),
                ("cta_label", models.CharField(blank=True, default="", max_length=100, verbose_name="Back CTA Button Label")),
                ("cta_url", models.CharField(blank=True, default="/new-arrivals", max_length=255, verbose_name="Back CTA URL")),
                (
                    "is_featured",
                    models.BooleanField(
                        default=False,
                        help_text="Mark up to 2 cards to feature on the homepage New Arrival section.",
                        verbose_name="Feature on Homepage",
                    ),
                ),
                ("facebook_url", models.CharField(blank=True, default="", max_length=500, verbose_name="Facebook URL")),
                ("instagram_url", models.CharField(blank=True, default="", max_length=500, verbose_name="Instagram URL")),
                ("youtube_url", models.CharField(blank=True, default="", max_length=500, verbose_name="YouTube URL")),
                ("tiktok_url", models.CharField(blank=True, default="", max_length=500, verbose_name="TikTok URL")),
                ("threads_url", models.CharField(blank=True, default="", max_length=500, verbose_name="Threads URL")),
                ("is_active", models.BooleanField(default=True, verbose_name="Is Active")),
                (
                    "section",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="items",
                        to="home.newarrivalsection",
                        verbose_name="Section",
                    ),
                ),
            ],
            options={
                "verbose_name": "New Arrival Item",
                "verbose_name_plural": "New Arrival Items",
                "db_table": "tbl_new_arrival_item",
                "ordering": ["order", "id"],
            },
        ),
        migrations.RunPython(seed_initial_new_arrivals, migrations.RunPython.noop),
    ]
