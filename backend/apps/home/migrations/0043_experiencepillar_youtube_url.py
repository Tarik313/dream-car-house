from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("home", "0042_preferencecategory_featured_vehicle_ids"),
    ]

    operations = [
        migrations.AddField(
            model_name="experiencepillar",
            name="youtube_url",
            field=models.CharField(
                blank=True,
                default="",
                help_text="YouTube video link played when clicking this showroom image.",
                max_length=500,
                verbose_name="YouTube Video URL",
            ),
        ),
    ]
