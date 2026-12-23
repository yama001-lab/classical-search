package io.github.yama001lab.classicalsearch

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class LinksTest {
    private val site = "https://yama001-lab.github.io/classical-search/"
    private val authorize = "https://accounts.spotify.com/authorize?client_id=x"
    private val links = Links(site)

    @Test fun siteStaysInApp() {
        assertEquals(Destination.IN_APP, links.destination("$site?code=a", authorize))
    }

    @Test fun loginStartsOnlyFromSite() {
        assertEquals(Destination.LOGIN, links.destination(authorize, site))
        assertEquals(Destination.IN_APP, links.destination(authorize, "https://accounts.spotify.com/ja/login"))
    }

    @Test fun loginPagesStayInApp() {
        assertEquals(Destination.IN_APP, links.destination("https://appleid.apple.com/auth", "https://accounts.spotify.com/ja/login"))
    }

    @Test fun spotifyLinksLeaveTheApp() {
        assertEquals(Destination.EXTERNAL, links.destination("https://open.spotify.com/album/1", site))
        assertEquals(Destination.EXTERNAL, links.destination("spotify:album:1", site))
        assertEquals(Destination.EXTERNAL, links.destination("https://example.com/", site))
    }

    @Test fun otherSchemesAreBlocked() {
        assertEquals(Destination.BLOCKED, links.destination("intent://x#Intent;end", site))
        assertEquals(Destination.BLOCKED, links.destination("file:///data/x", site))
        assertEquals(Destination.BLOCKED, links.destination("http://example.com/", site))
    }

    @Test fun stateMarkSurvivesTheRoundTrip() {
        assertEquals("$authorize&state=app.s1&scope=", links.markForApp("$authorize&state=s1&scope="))
        assertEquals("$site?code=c&state=s1", links.callbackToSite("classicalsearch://callback?code=c&state=app.s1"))
        assertEquals("$site?error=access_denied&state=s1", links.callbackToSite("classicalsearch://callback?error=access_denied&state=app.s1"))
    }

    @Test fun stateIsAddedWhenThePageSentNone() {
        assertEquals("$authorize&state=app.", links.markForApp(authorize))
        assertEquals("$site?code=c&state=", links.callbackToSite("classicalsearch://callback?code=c&state=app."))
    }

    @Test fun unknownCallbacksAreIgnored() {
        assertNull(links.callbackToSite("classicalsearch://callback"))
        assertNull(links.callbackToSite("classicalsearch://callback.evil?code=c"))
    }
}
