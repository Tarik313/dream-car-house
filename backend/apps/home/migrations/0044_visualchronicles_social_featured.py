from django.db import migrations, models


def mark_initial_five_featured(apps, schema_editor):
    VisualChroniclesItem = apps.get_model("home", "VisualChroniclesItem")
    items = list(VisualChroniclesItem.objects.filter(is_active=True).order_by("order", "id")[:5])
    for item in items:
        item.is_featured = True
        item.save(update_fields=["is_featured"])


class Migration(migrations.Migration):

    dependencies = [
        ("home", "0043_experiencepillar_youtube_url"),
    ]

    operations = [
        migrations.AddField(
            model_name="visualchroniclesitem",
            name="facebook_url",
            field=models.CharField(blank=True, default="", max_length=500, verbose_name="Facebook URL"),
        ),
        migrations.AddField(
            model_name="visualchroniclesitem",
            name="instagram_url",
            field=models.CharField(blank=True, default="", max_length=500, verbose_name="Instagram URL"),
        ),
        migrations.AddField(
            model_name="visualchroniclesitem",
            name="is_featured",
            field=models.BooleanField(
                default=False,
                help_text="Mark up to 5 cards to feature on the homepage Media & Gallery section.",
                verbose_name="Feature on Homepage",
            ),
        ),
        migrations.AddField(
            model_name="visualchroniclesitem",
            name="threads_url",
            field=models.CharField(blank=True, default="", max_length=500, verbose_name="Threads URL"),
        ),
        migrations.AddField(
            model_name="visualchroniclesitem",
            name="tiktok_url",
            field=models.CharField(blank=True, default="", max_length=500, verbose_name="TikTok URL"),
        ),
        migrations.AddField(
            model_name="visualchroniclesitem",
            name="youtube_url",
            field=models.CharField(blank=True, default="", max_length=500, verbose_name="YouTube URL"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="back_number",
            field=models.CharField(blank=True, default="", max_length=10, verbose_name="Back Number (e.g. 01, 02)"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="back_pill",
            field=models.CharField(blank=True, default="", max_length=100, verbose_name="Back Pill Badge"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="cta_label",
            field=models.CharField(blank=True, default="", max_length=100, verbose_name="Back CTA Button Label"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="cta_url",
            field=models.CharField(blank=True, default="/gallery", max_length=255, verbose_name="Back CTA URL"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="description",
            field=models.TextField(blank=True, default="", verbose_name="Card Back Description"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="front_alt",
            field=models.CharField(blank=True, default="", max_length=200, verbose_name="Front Image Alt Text"),
        ),
        migrations.AlterField(
            model_name="visualchroniclesitem",
            name="front_badge",
            field=models.CharField(blank=True, default="", max_length=100, verbose_name="Front Floating Badge"),
        ),
        migrations.RunPython(mark_initial_five_featured, migrations.RunPython.noop),
    ]
