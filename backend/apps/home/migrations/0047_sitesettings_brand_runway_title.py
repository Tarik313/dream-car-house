from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("home", "0046_new_arrival_section_and_items"),
    ]

    operations = [
        migrations.AddField(
            model_name="sitesettings",
            name="brand_runway_title",
            field=models.CharField(
                blank=True,
                default="Prestigious Automotive Marques",
                max_length=200,
                verbose_name="Brand Runway Heading",
            ),
        ),
    ]
