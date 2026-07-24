(function () {
    var payload = JSON.stringify({ path: window.location.pathname });
    if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/visit', blob);
    } else {
        fetch('/api/visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
        }).catch(function () {});
    }
})();
