from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("home", "0047_sitesettings_brand_runway_title"),
    ]

    operations = [
        migrations.AddField(
            model_name="socialmedia",
            name="tiktok",
            field=models.URLField(blank=True, max_length=300, null=True, verbose_name="TikTok"),
        ),
        migrations.AddField(
            model_name="socialmedia",
            name="threads",
            field=models.URLField(blank=True, max_length=300, null=True, verbose_name="Threads"),
        ),
    ]
