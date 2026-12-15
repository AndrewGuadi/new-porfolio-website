"""Regression tests for the direct-link OpenWorks proposal route."""
import unittest

from app import app


class OpenWorksRoutesTest(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_proposal_is_served_with_noindex(self):
        with self.client.get("/openworks/") as response:
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.mimetype, "text/html")
            self.assertEqual(response.headers["X-Robots-Tag"], "noindex, nofollow")
            self.assertIn(b'content="noindex, nofollow"', response.data)
            self.assertIn(b'Enterprise-grade intelligence.', response.data)
            self.assertIn(b'https://www.andrewguasch.com/openworks/', response.data)
            self.assertIn(b'id="annual-value"', response.data)

    def test_redirects_to_canonical_route(self):
        for alias in ("/openworks", "/openworks/index.html"):
            with self.subTest(alias=alias), self.client.get(alias) as response:
                self.assertEqual(response.status_code, 308)
                self.assertTrue(response.headers["Location"].endswith("/openworks/"))

    def test_local_assets_are_served(self):
        for name, mimetype in (
            ("proposal.css", "text/css"),
            ("proposal.js", ("text/javascript", "application/javascript")),
            ("main-street.webp", "image/webp"),
        ):
            with self.subTest(name=name), self.client.get("/openworks/" + name) as response:
                self.assertEqual(response.status_code, 200)
                allowed = (mimetype,) if isinstance(mimetype, str) else mimetype
                self.assertIn(response.mimetype, allowed)
                self.assertGreater(len(response.data), 100)

    def test_existing_portfolio_and_smart_room_are_unchanged(self):
        for path in ("/", "/story.html", "/work.html", "/community.html",
                     "/project-room.html", "/smart-room/", "/mark.svg"):
            with self.subTest(path=path), self.client.get(path) as response:
                self.assertEqual(response.status_code, 200)
                self.assertNotIn("X-Robots-Tag", response.headers)

    def test_proposal_not_in_main_navigation_or_sitemap(self):
        for path in ("/", "/sitemap.xml"):
            with self.subTest(path=path), self.client.get(path) as response:
                self.assertEqual(response.status_code, 200)
                self.assertNotIn(b"/openworks/", response.data)


if __name__ == "__main__":
    unittest.main()
