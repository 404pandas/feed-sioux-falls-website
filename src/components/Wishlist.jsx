import React, { memo, useEffect, useRef, useState } from 'react';
import Button from './Button';
import Icon from './Icon';
import { ORG } from '../config/org';
import { WISHLIST_ART, WISHLIST_ITEMS } from '../config/wishlist';

const SHIP_TO = `${ORG.name}, ${ORG.pantry.address}`;

function Art({ name }) {
  return (
    <svg className="wish-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {(WISHLIST_ART[name] || []).map(([Shape, props], i) => (
        <Shape key={i} {...props} />
      ))}
    </svg>
  );
}

function CopyAddress() {
  const addressRef = useRef(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SHIP_TO);
      setMessage('Copied');
    } catch {
      // Clipboard blocked: select the address so it can be copied by hand.
      window.getSelection()?.selectAllChildren(addressRef.current);
      setMessage('Selected, now copy');
    }
  }

  return (
    <div className="wish-ship">
      <div>
        <strong>Please ship to:</strong>
        <address ref={addressRef}>{SHIP_TO}</address>
      </div>
      <Button small variant="outline" onClick={copy}>
        {message || 'Copy address'}
      </Button>
      <span className="visually-hidden" role="status">
        {message}
      </span>
    </div>
  );
}

// Swipeable row of the most needed things on the Amazon wish list. Items and
// links live in src/config/wishlist.js. The browser does the scrolling and
// snapping (CSS), so moving through the cards never re-renders anything.
function Wishlist() {
  const rowRef = useRef(null);

  function scrollCards(direction) {
    const [first, second] = rowRef.current.children;
    rowRef.current.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  return (
    <div className="wishlist">
      <h3 className="h2">Send supplies straight to the pantry</h3>
      <p className="body-text">
        Pick something from our Amazon wish list. It ships right to us and gets handed out on Saturday.
      </p>

      <CopyAddress />

      <ul className="wish-row" ref={rowRef} tabIndex={0} aria-label="Most needed wish list items">
        {WISHLIST_ITEMS.map((item) => (
          <li key={item.name} className="card wish-card">
            <div className="wish-pic">
              <Art name={item.art} />
            </div>
            <span className={`pill wish-tag${item.top ? ' is-top' : ''}`}>{item.tag}</span>
            <h4 className="wish-name">{item.name}</h4>
            <p className="body-muted">{item.size}</p>
            <p className="wish-price">{item.price}</p>
            <Button
              small
              variant="coin"
              href={item.url || ORG.links.amazonWishlist}
              ariaLabel={`Buy on the wish list: ${item.name}`}
            >
              Buy on the wish list
            </Button>
          </li>
        ))}
      </ul>

      <div className="wish-foot">
        <div className="wish-nav">
          <button type="button" className="icon-button" aria-label="Previous items" onClick={() => scrollCards(-1)}>
            <Icon name="chevronLeft" />
          </button>
          <button type="button" className="icon-button" aria-label="More items" onClick={() => scrollCards(1)}>
            <Icon name="chevronRight" />
          </button>
        </div>
        <Button href={ORG.links.amazonWishlist} variant="accent">
          See the full wish list <Icon name="external" />
        </Button>
        <p className="body-muted">
          Checkout happens on Amazon with your own account. Prices are approximate and can change.
        </p>
      </div>
    </div>
  );
}

export default memo(Wishlist);
