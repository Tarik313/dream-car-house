from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("inventory", "0043_show_inventory_prices"),
    ]

    operations = [
        migrations.AddField(
            model_name="inventory",
            name="facebook_url",
            field=models.URLField(
                blank=True,
                max_length=500,
                null=True,
                verbose_name="Facebook URL",
            ),
        ),
    ]
