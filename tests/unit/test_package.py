from importlib.metadata import version

import sqladmin_basecoat


def test_the_version_is_that_of_the_package():
    assert sqladmin_basecoat.__version__ == version("sqladmin-basecoat")
