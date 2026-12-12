from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import FileExtensionValidator
from core.utils import images_path_dir


class NewArrivalSection(models.Model):
    heading = models.CharField(
        max_length=200,
        default="New Arrival",
        verbose_name=_("Section Heading"),
    )
    subtitle = models.TextField(
        default="",
        blank=True,
        verbose_name=_("Section Subtitle"),
    )
    stats_number = models.CharField(
        max_length=50,
        default="-",
        blank=True,
        verbose_name=_("Stats Number Badge"),
    )
    stats_label = models.CharField(
        max_length=100,
        default="New Arrivals",
        blank=True,
        verbose_name=_("Stats Label"),
    )
    archive_tag = models.CharField(
        max_length=100,
        default="",
        blank=True,
        verbose_name=_("Footer Archive Tag"),
    )
    archive_description = models.TextField(
        default="",
        blank=True,
        verbose_name=_("Footer Archive Description"),
    )
    archive_cta_label = models.CharField(
        max_length=150,
        default="See All New Arrivals",
        blank=True,
        verbose_name=_("Footer CTA Label"),
    )
    archive_cta_url = models.CharField(
        max_length=255,
        default="/new-arrivals",
        blank=True,
        verbose_name=_("Footer CTA Destination URL"),
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("Is Active"),
    )
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"New Arrival Section: {self.heading}"

    class Meta:
        verbose_name = _("New Arrival Section")
        verbose_name_plural = _("New Arrival Section")
        db_table = "tbl_new_arrival_section"


class NewArrivalItem(models.Model):
    section = models.ForeignKey(
        NewArrivalSection,
        on_delete=models.CASCADE,
        related_name="items",
        verbose_name=_("Section"),
    )
    card_type = models.CharField(
        max_length=20,
        default="hero",
        blank=True,
        verbose_name=_("Card Grid Layout Style"),
    )
    order = models.PositiveIntegerField(
        default=1,
        verbose_name=_("Display Order"),
    )
    front_image = models.FileField(
        upload_to=images_path_dir,
        max_length=500,
        blank=True,
        null=True,
        validators=[FileExtensionValidator(["jpg", "jpeg", "png", "webp"])],
        verbose_name=_("Front Media Image"),
    )
    front_image_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
        verbose_name=_("Remote Media Image URL"),
    )
    front_alt = models.CharField(
        max_length=200,
        default="",
        blank=True,
        verbose_name=_("Front Image Alt Text"),
    )
    front_badge = models.CharField(
        max_length=100,
        default="",
        blank=True,
        verbose_name=_("Front Floating Badge"),
    )
    back_pill = models.CharField(
        max_length=100,
        default="",
        blank=True,
        verbose_name=_("Back Pill Badge"),
    )
    back_number = models.CharField(
        max_length=10,
        default="",
        blank=True,
        verbose_name=_("Back Number"),
    )
    title = models.CharField(
        max_length=200,
        verbose_name=_("Card Title"),
    )
    description = models.TextField(
        default="",
        blank=True,
        verbose_name=_("Card Back Description"),
    )
    specs = models.JSONField(
        default=list,
        blank=True,
        verbose_name=_("Card Specifications / Tags"),
    )
    cta_label = models.CharField(
        max_length=100,
        default="",
        blank=True,
        verbose_name=_("Back CTA Button Label"),
    )
    cta_url = models.CharField(
        max_length=255,
        default="/new-arrivals",
        blank=True,
        verbose_name=_("Back CTA URL"),
    )
    is_featured = models.BooleanField(
        default=False,
        verbose_name=_("Feature on Homepage"),
        help_text=_("Mark up to 2 cards to feature on the homepage New Arrival section."),
    )
    facebook_url = models.CharField(
        max_length=500,
        default="",
        blank=True,
        verbose_name=_("Facebook URL"),
    )
    instagram_url = models.CharField(
        max_length=500,
        default="",
        blank=True,
        verbose_name=_("Instagram URL"),
    )
    youtube_url = models.CharField(
        max_length=500,
        default="",
        blank=True,
        verbose_name=_("YouTube URL"),
    )
    tiktok_url = models.CharField(
        max_length=500,
        default="",
        blank=True,
        verbose_name=_("TikTok URL"),
    )
    threads_url = models.CharField(
        max_length=500,
        default="",
        blank=True,
        verbose_name=_("Threads URL"),
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("Is Active"),
    )

    def __str__(self):
        return f"{self.order} - {self.title}"

    class Meta:
        verbose_name = _("New Arrival Item")
        verbose_name_plural = _("New Arrival Items")
        db_table = "tbl_new_arrival_item"
        ordering = ["order", "id"]
