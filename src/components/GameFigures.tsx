import { ELEPHANT_COLOR_META } from '../data/cards';
import type { ElephantColor, ElephantToken, FigureType } from '../types/game';
import {
  DISNEY_CROWN_OFFSETS,
  DisneyBoardBody,
  DisneyFigureAvatar,
  isDisneyFigure,
} from './DisneyFigures';
import {
  DISNEY_EXTRA_CROWN_OFFSETS,
  DisneyExtraAvatar,
  DisneyExtraBody,
  isDisneyExtraFigure,
} from './DisneyFiguresExtra';
import {
  POKEMON_CROWN_OFFSETS,
  PokemonBoardBody,
  PokemonFigureAvatar,
  isPokemonFigure,
} from './PokemonFigures';
import {
  WORLD_A_CROWN_OFFSETS,
  WorldFigureAAvatar,
  WorldFigureABody,
  isWorldFigureA,
} from './WorldFiguresA';
import {
  WORLD_B_CROWN_OFFSETS,
  WorldFigureBAvatar,
  WorldFigureBBody,
  isWorldFigureB,
} from './WorldFiguresB';

const WARM_INK = '#4A3F3A';
const EYE_INK = '#2C2A3A';
const CHEEK_PINK = '#FF9FA6';
const GINGER_FILL = '#C67C43';
const GINGER_LIGHT = '#DB965E';
const GINGER_DARK = '#7A431D';
const GOTHEL_HAIR = '#261E24';
const GOTHEL_HAIR_HI = '#4B3F48';
const GOTHEL_SKIN = '#F6D9C6';
const GOTHEL_SKIN_DARK = '#7A5147';
const GOTHEL_WINE = '#7D1F3F';
const GOTHEL_WINE_DARK = '#4E1227';
const GOTHEL_GOLD = '#E9BA4B';
const GOTHEL_GOLD_DARK = '#A97B18';

function renderAvatarArtwork(figure: FigureType, color: ElephantColor) {
  switch (figure) {
    case 'elephant': {
      const palette = ELEPHANT_COLOR_META[color];
      return (
        <>
          {/* Left floppy ear */}
          <ellipse cx="15" cy="31" rx="10.5" ry="12.5" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.4" />
          <ellipse cx="15.5" cy="31.5" rx="6.4" ry="8.4" fill={palette.earHex} />
          {/* Right floppy ear */}
          <ellipse cx="49" cy="31" rx="10.5" ry="12.5" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.4" />
          <ellipse cx="48.5" cy="31.5" rx="6.4" ry="8.4" fill={palette.earHex} />
          {/* Hair tuft */}
          <path
            d="M28.5 14.5c1-4.2 3.8-6 5-3.2 1.8-2.8 4.8-0.2 3 4"
            stroke={palette.darkHex}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Head */}
          <ellipse cx="32" cy="31.5" rx="17.5" ry="16.5" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.4" />
          {/* Soft highlight */}
          <ellipse cx="25.5" cy="22.5" rx="6.8" ry="3.6" fill="#FFFFFF" opacity="0.26" transform="rotate(-14 25.5 22.5)" />
          {/* Rosy cheeks */}
          <circle cx="21.5" cy="36.5" r="3.6" fill={CHEEK_PINK} opacity="0.62" />
          <circle cx="42.5" cy="36.5" r="3.6" fill={CHEEK_PINK} opacity="0.62" />
          {/* Eyes */}
          <circle cx="24.8" cy="29.5" r="3.1" fill={EYE_INK} />
          <circle cx="25.9" cy="28.3" r="1.15" fill="#FFFFFF" />
          <circle cx="39.2" cy="29.5" r="3.1" fill={EYE_INK} />
          <circle cx="40.3" cy="28.3" r="1.15" fill="#FFFFFF" />
          {/* Soft happy brows */}
          <path d="M21.8 24.4q3-1.8 5.6-0.4M36.6 24q2.6-1.4 5.6 0.4" stroke={palette.darkHex} strokeWidth="1.7" strokeLinecap="round" opacity="0.65" />
          {/* Curled trunk */}
          <path
            d="M27 35.5c0 9 3 16 10 16.5 4.2 0.2 7.2-2.6 7.2-6.6 0-3.1-2-5.1-4.1-4.2-2 0.8-2 3.8-4.1 3.8-2 0-3-3.6-3-9.5"
            fill={palette.hex}
            stroke={palette.darkHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Trunk creases */}
          <path
            d="M29.4 41.2c2 0 3.6-0.4 4.6-1.2M30.8 46c1.6 0.1 2.9-0.2 3.9-0.9"
            stroke={palette.darkHex}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />
        </>
      );
    }

    case 'lion': {
      return (
        <>
          {/* Fluffy scalloped amber mane */}
          <path
            d="M32 7c3.6 0 6.2 2.2 7.4 4.2 2.6-1.4 6.2-0.8 8.3 1.8 2 2.5 1.8 5.6 0.8 7.8 2.8 1.4 4.8 4.2 4.8 7.7 0 3.4-1.8 6-4.2 7.4 1.2 2.6 0.6 6.2-2 8.4-2.4 2-5.6 2-8 1-1.4 2.8-4 4.7-7.1 4.7s-5.7-1.9-7.1-4.7c-2.4 1-5.6 1-8-1-2.6-2.2-3.2-5.8-2-8.4-2.4-1.4-4.2-4-4.2-7.4 0-3.5 2-6.3 4.8-7.7-1-2.2-1.2-5.3 0.8-7.8 2.1-2.6 5.7-3.2 8.3-1.8C25.8 9.2 28.4 7 32 7z"
            fill="#E38E25"
            stroke="#8F4C10"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Inner mane warmth */}
          <circle cx="32" cy="31" r="20.2" fill="#F2A93A" opacity="0.55" />
          {/* Round cub ears */}
          <circle cx="18.5" cy="18.5" r="5.8" fill="#F7CA5E" stroke="#8F4C10" strokeWidth="2.1" />
          <circle cx="18.5" cy="18.5" r="3" fill="#FAD2A8" />
          <circle cx="45.5" cy="18.5" r="5.8" fill="#F7CA5E" stroke="#8F4C10" strokeWidth="2.1" />
          <circle cx="45.5" cy="18.5" r="3" fill="#FAD2A8" />
          {/* Golden cub face */}
          <ellipse cx="32" cy="33.5" rx="16" ry="14.8" fill="#F8CD62" stroke="#8F4C10" strokeWidth="2.2" />
          {/* Forehead shine */}
          <ellipse cx="26.5" cy="24.2" rx="5.5" ry="2.6" fill="#FFFFFF" opacity="0.28" transform="rotate(-12 26.5 24.2)" />
          {/* Hair tuft */}
          <path d="M29 19.8c1-2.8 3.2-3.4 4.2-1.2 1-1.5 2.8-0.6 2.2 1.6" stroke="#8F4C10" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Soft cream muzzle */}
          <ellipse cx="32" cy="40" rx="8.6" ry="5.6" fill="#FFF3D8" />
          {/* Rosy cheeks */}
          <circle cx="21" cy="37.5" r="3.2" fill={CHEEK_PINK} opacity="0.62" />
          <circle cx="43" cy="37.5" r="3.2" fill={CHEEK_PINK} opacity="0.62" />
          {/* Glossy eyes */}
          <circle cx="25.5" cy="31.5" r="3" fill={EYE_INK} />
          <circle cx="26.5" cy="30.3" r="1.1" fill="#FFFFFF" />
          <circle cx="38.5" cy="31.5" r="3" fill={EYE_INK} />
          <circle cx="39.5" cy="30.3" r="1.1" fill="#FFFFFF" />
          {/* Cute triangular nose */}
          <path d="M28.6 36.2c0-1.1 1.5-1.7 3.4-1.7s3.4 0.6 3.4 1.7c0 1.4-2.1 2.9-3.4 2.9s-3.4-1.5-3.4-2.9z" fill="#7D421B" />
          {/* Happy smile */}
          <path d="M32 39.1v1.4M27.6 41.2c1.4 1.8 3.1 1.9 4.4 0.1 1.3 1.8 3 1.7 4.4-0.1" stroke="#6F3815" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Delicate whiskers */}
          <path d="M18.5 37.8h-3.8M18.8 40.6l-3.6 1M45.5 37.8h3.8M45.2 40.6l3.6 1" stroke="#8F4C10" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
        </>
      );
    }

    case 'bunny': {
      return (
        <>
          {/* Left tall upright ear */}
          <g transform="rotate(-10 22 20)">
            <ellipse cx="22" cy="18.5" rx="6.5" ry="14" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2.2" />
            <ellipse cx="22" cy="19.5" rx="3.5" ry="9.5" fill="#F8B5C8" />
          </g>
          {/* Right ear with playful tilt */}
          <g transform="rotate(20 42 21)">
            <ellipse cx="42" cy="19.5" rx="6.4" ry="13.5" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2.2" />
            <ellipse cx="42" cy="20.5" rx="3.4" ry="9.1" fill="#F8B5C8" />
          </g>
          {/* Fluffy face with soft cheeks */}
          <path
            d="M32 23.5c9.8 0 17.5 6.4 17.5 14.2 0 7.6-7.7 13.8-17.5 13.8S14.5 45.3 14.5 37.7C14.5 29.9 22.2 23.5 32 23.5z"
            fill="#FFFDF9"
            stroke="#7E6B64"
            strokeWidth="2.2"
          />
          {/* Subtle top shadow/highlight */}
          <ellipse cx="26" cy="28.8" rx="5.5" ry="2.5" fill="#F3E9E4" opacity="0.55" transform="rotate(-12 26 28.8)" />
          {/* Little forehead tuft */}
          <path d="M29.2 23.8c1-2.6 2.8-3 3.4-0.8 1-1.5 2.7-0.8 2.1 1.1" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          {/* Rosy cheeks */}
          <ellipse cx="20.4" cy="40.5" rx="3.8" ry="2.9" fill={CHEEK_PINK} opacity="0.65" />
          <ellipse cx="43.6" cy="40.5" rx="3.8" ry="2.9" fill={CHEEK_PINK} opacity="0.65" />
          {/* Glossy eyes */}
          <circle cx="25" cy="35" r="3" fill={EYE_INK} />
          <circle cx="26.1" cy="33.8" r="1.1" fill="#FFFFFF" />
          <circle cx="39" cy="35" r="3" fill={EYE_INK} />
          <circle cx="40.1" cy="33.8" r="1.1" fill="#FFFFFF" />
          {/* Pink button nose */}
          <ellipse cx="32" cy="39.2" rx="3.1" ry="2.2" fill="#F08AA8" stroke="#A6536E" strokeWidth="1.4" />
          {/* Sweet bunny mouth */}
          <path d="M32 41.4v1.5M28.2 43.4c1.3 1.7 2.8 1.6 3.8-0.2 1 1.8 2.5 1.9 3.8 0.2" stroke="#6E5A54" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Delicate whiskers */}
          <path d="M16.5 39.2l-5-1.1M16.5 42.2l-4.8 0.9M47.5 39.2l5-1.1M47.5 42.2l4.8 0.9" stroke="#8C7770" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        </>
      );
    }

    case 'frog': {
      return (
        <>
          {/* Perched eye domes */}
          <circle cx="20.5" cy="22" r="9.6" fill="#63C66A" stroke="#2D7035" strokeWidth="2.3" />
          <circle cx="43.5" cy="22" r="9.6" fill="#63C66A" stroke="#2D7035" strokeWidth="2.3" />
          {/* Wide rounded happy frog face */}
          <ellipse cx="32" cy="37" rx="22" ry="15.8" fill="#63C66A" stroke="#2D7035" strokeWidth="2.3" />
          {/* Soft pale chin belly */}
          <path d="M16.5 43.5c4 6.2 10 8.5 15.5 8.5s11.5-2.3 15.5-8.5c-4.5 2-9.8 3-15.5 3s-11-1-15.5-3z" fill="#D5F4CF" opacity="0.88" />
          {/* Join eye domes cleanly */}
          <ellipse cx="20.5" cy="26.5" rx="7.2" ry="5.5" fill="#63C66A" />
          <ellipse cx="43.5" cy="26.5" rx="7.2" ry="5.5" fill="#63C66A" />
          {/* Forehead shine */}
          <ellipse cx="32" cy="27.5" rx="7.5" ry="2.6" fill="#A5EBA0" opacity="0.55" />
          {/* Big bright glossy eyes */}
          <circle cx="20.5" cy="21.5" r="6.4" fill="#FFFFFF" stroke="#2D7035" strokeWidth="1.8" />
          <circle cx="21.4" cy="21.5" r="3.4" fill={EYE_INK} />
          <circle cx="22.6" cy="20.1" r="1.3" fill="#FFFFFF" />
          <circle cx="19.9" cy="23.1" r="0.7" fill="#FFFFFF" />
          <circle cx="43.5" cy="21.5" r="6.4" fill="#FFFFFF" stroke="#2D7035" strokeWidth="1.8" />
          <circle cx="42.6" cy="21.5" r="3.4" fill={EYE_INK} />
          <circle cx="43.8" cy="20.1" r="1.3" fill="#FFFFFF" />
          <circle cx="41.1" cy="23.1" r="0.7" fill="#FFFFFF" />
          {/* Tiny nostrils */}
          <circle cx="28.6" cy="34.2" r="1.2" fill="#2D7035" />
          <circle cx="35.4" cy="34.2" r="1.2" fill="#2D7035" />
          {/* Rosy cheeks */}
          <ellipse cx="18.2" cy="39.5" rx="4.2" ry="3" fill={CHEEK_PINK} opacity="0.68" />
          <ellipse cx="45.8" cy="39.5" rx="4.2" ry="3" fill={CHEEK_PINK} opacity="0.68" />
          {/* Big warm smile */}
          <path d="M19.5 40.5c3.5 5.2 8.2 7.2 12.5 7.2s9-2 12.5-7.2" stroke="#255A2B" strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'cat': {
      return (
        <>
          {/* Left pointy ear */}
          <path d="M15 26L14 11c-0.1-1.6 1.6-2.6 2.9-1.7L27 17z" fill="#F29544" stroke="#944C17" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M17.4 23.2L17 13.8l7.2 5.4z" fill="#F9B5C2" />
          {/* Right pointy ear */}
          <path d="M49 26L50 11c0.1-1.6-1.6-2.6-2.9-1.7L37 17z" fill="#F29544" stroke="#944C17" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46.6 23.2L47 13.8l-7.2 5.4z" fill="#F9B5C2" />
          {/* Red collar behind chin */}
          <path d="M19 46.5c4.2 3.2 8.8 4.6 13 4.6s8.8-1.4 13-4.6" stroke="#DF4847" strokeWidth="6.4" strokeLinecap="round" fill="none" />
          <path d="M19 46.5c4.2 3.2 8.8 4.6 13 4.6s8.8-1.4 13-4.6" stroke="#9D2423" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.45" transform="translate(0 2.5)" />
          {/* Cat head */}
          <ellipse cx="32" cy="32.2" rx="18" ry="15.5" fill="#F29544" stroke="#944C17" strokeWidth="2.2" />
          {/* Forehead tabby stripes */}
          <path d="M32 17.5v6M26.5 18.8l1.2 4.6M37.5 18.8l-1.2 4.6" stroke="#B65B1C" strokeWidth="2.4" strokeLinecap="round" />
          {/* Cheek stripes */}
          <path d="M15.4 31h3.6M15.6 34.8h3.4M48.6 31h-3.6M48.4 34.8h-3.4" stroke="#B65B1C" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          {/* Cream muzzle patch */}
          <ellipse cx="32" cy="38.2" rx="8.2" ry="5.5" fill="#FFF3E1" />
          {/* Rosy cheeks */}
          <circle cx="21" cy="36.2" r="3.2" fill={CHEEK_PINK} opacity="0.6" />
          <circle cx="43" cy="36.2" r="3.2" fill={CHEEK_PINK} opacity="0.6" />
          {/* Glossy cat eyes */}
          <circle cx="24.8" cy="30.5" r="3" fill={EYE_INK} />
          <circle cx="25.9" cy="29.3" r="1.1" fill="#FFFFFF" />
          <circle cx="39.2" cy="30.5" r="3" fill={EYE_INK} />
          <circle cx="40.3" cy="29.3" r="1.1" fill="#FFFFFF" />
          {/* Pink triangular nose */}
          <path d="M29.4 35c0-0.9 1.2-1.4 2.6-1.4s2.6 0.5 2.6 1.4c0 1.2-1.6 2.5-2.6 2.5s-2.6-1.3-2.6-2.5z" fill="#EC7E9C" stroke="#A64E67" strokeWidth="1.1" />
          {/* Sweet smile */}
          <path d="M32 37.5v1.3M28 39.8c1.4 1.5 3 1.4 4-0.3 1 1.7 2.6 1.8 4 0.3" stroke="#6F3815" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          {/* Whiskers */}
          <path d="M17.8 36.8l-5.6-1.2M17.8 39.6l-5.4 1M46.2 36.8l5.6-1.2M46.2 39.6l5.4 1" stroke="#6F3815" strokeWidth="1.25" strokeLinecap="round" opacity="0.65" />
          {/* Golden collar bell */}
          <circle cx="32" cy="52" r="4.8" fill="#F7C948" stroke="#A97A12" strokeWidth="1.8" />
          <circle cx="32" cy="52.6" r="1.2" fill="#8C620D" />
          <path d="M29.5 50.8h5" stroke="#FFF4BE" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        </>
      );
    }

    case 'unicorn': {
      return (
        <>
          {/* Flowing pastel rainbow back mane */}
          <path d="M18 25c-6.5 1.5-9.5 7.5-7 13.5 1.2 2.8 4.4 3.4 6.6 1.4z" fill="#F694C1" stroke="#8F6A8C" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M17 31c-5.2 2.2-7.2 7.8-4.5 12.2 1.8 2.8 5.2 2.6 7-0.2z" fill="#7BDFF2" stroke="#8F6A8C" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Cute ears */}
          <path d="M18 26L14.5 14.5c-0.5-1.5 1.2-2.7 2.5-1.8L25 19.5z" fill="#FFFDFB" stroke="#84708C" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M19 23.4L17 16.5l5.4 4.5z" fill="#F9B8D0" />
          <path d="M46 26L49.5 14.5c0.5-1.5-1.2-2.7-2.5-1.8L39 19.5z" fill="#FFFDFB" stroke="#84708C" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M45 23.4L47 16.5l-5.4 4.5z" fill="#F9B8D0" />
          {/* Shimmering golden spiral horn */}
          <path d="M27.2 21L32 4.6L36.8 21z" fill="#F9D55C" stroke="#B48112" strokeWidth="2" strokeLinejoin="round" />
          <path d="M29.4 14.2l4.8-2.2M28.3 18l6.8-2.8M30.7 10.1l2.8-1.2" stroke="#B48112" strokeWidth="1.35" strokeLinecap="round" opacity="0.7" />
          {/* Twinkling dot next to horn */}
          <path d="M42.5 9.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#F9DC5C" stroke="#D19A1A" strokeWidth="0.7" />
          <circle cx="22.5" cy="10" r="1.4" fill="#F694C1" />
          {/* White unicorn head */}
          <ellipse cx="32" cy="36.5" rx="17" ry="15.5" fill="#FFFDFB" stroke="#84708C" strokeWidth="2.2" />
          {/* Pastel rainbow forelock tufts */}
          <path d="M23 23.2c1.5-4.4 6.2-6 9.5-3.2-1.8 3.6-5.4 5.2-9.5 3.2z" fill="#F9DC5C" stroke="#8F6A8C" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M31.5 21.8c3.6-3.4 8.6-2 10.8 2.4-4 2.2-8.2 1.2-10.8-2.4z" fill="#8CE5B7" stroke="#8F6A8C" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M26 23.8c2.6-2.4 6.8-2.2 9.4 0.8-3 2.4-6.8 2.2-9.4-0.8z" fill="#F694C1" stroke="#8F6A8C" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Rosy cheeks */}
          <ellipse cx="21.5" cy="40.2" rx="3.7" ry="2.7" fill="#FFA4C4" opacity="0.65" />
          <ellipse cx="42.5" cy="40.2" rx="3.7" ry="2.7" fill="#FFA4C4" opacity="0.65" />
          {/* Soft tinted muzzle */}
          <ellipse cx="32" cy="44.2" rx="7.6" ry="4.5" fill="#FCEBF3" opacity="0.8" />
          {/* Shiny eyes with cute lash flick */}
          <path d="M21.8 32.5l-1.8-1.4M42.2 32.5l1.8-1.4" stroke="#3F3245" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="25" cy="34.5" r="3" fill={EYE_INK} />
          <circle cx="26.1" cy="33.3" r="1.15" fill="#FFFFFF" />
          <circle cx="24.2" cy="35.6" r="0.6" fill="#FFFFFF" />
          <circle cx="39" cy="34.5" r="3" fill={EYE_INK} />
          <circle cx="40.1" cy="33.3" r="1.15" fill="#FFFFFF" />
          <circle cx="38.2" cy="35.6" r="0.6" fill="#FFFFFF" />
          {/* Tiny nostrils & smile */}
          <circle cx="29.8" cy="42.8" r="1" fill="#C492AB" />
          <circle cx="34.2" cy="42.8" r="1" fill="#C492AB" />
          <path d="M28.8 45.6c2 1.8 4.4 1.8 6.4 0" stroke="#9B6E86" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'gingerbread-man': {
      return (
        <>
          {/* Cookie head */}
          <circle cx="32" cy="30" r="18.2" fill={GINGER_FILL} stroke={GINGER_DARK} strokeWidth="2.4" />
          {/* Soft baked highlight */}
          <ellipse cx="25.5" cy="21.5" rx="6.5" ry="3.2" fill={GINGER_LIGHT} opacity="0.65" transform="rotate(-16 25.5 21.5)" />
          {/* Wavy white icing hair accent */}
          <path
            d="M17.5 22c3.5-4.8 8.8-7.4 14.5-7.4 5.7 0 11 2.6 14.5 7.4-2.5 1.8-4.8 1.5-6.6-0.2-2.2 2.4-5.2 2.4-7.9 0-2.7 2.4-5.7 2.4-7.9 0-1.8 1.7-4.1 2-6.6 0.2z"
            fill="#FFFDF9"
            stroke="#C9B8A9"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Rosy cheeks */}
          <circle cx="21" cy="34.2" r="3.6" fill={CHEEK_PINK} opacity="0.68" />
          <circle cx="43" cy="34.2" r="3.6" fill={CHEEK_PINK} opacity="0.68" />
          {/* Shiny dark eyes */}
          <circle cx="24.8" cy="29" r="3.1" fill={EYE_INK} />
          <circle cx="25.9" cy="27.8" r="1.15" fill="#FFFFFF" />
          <circle cx="39.2" cy="29" r="3.1" fill={EYE_INK} />
          <circle cx="40.3" cy="27.8" r="1.15" fill="#FFFFFF" />
          {/* Joyful white icing smile */}
          <path d="M23.5 36.2c2.5 4.8 14.5 4.8 17 0" stroke="#FFFDF9" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Cute button nose dot */}
          <circle cx="32" cy="33" r="1.7" fill="#FFFDF9" opacity="0.9" />
          {/* Bright red bow tie */}
          <path d="M32 49.5L21 44c-1.8-0.9-3.6 0.4-3.6 2.4v6.2c0 2 1.8 3.3 3.6 2.4z" fill="#EE5D5B" stroke="#9F2E2D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 49.5L43 44c1.8-0.9 3.6 0.4 3.6 2.4v6.2c0 2-1.8 3.3-3.6 2.4z" fill="#EE5D5B" stroke="#9F2E2D" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="49.5" r="4.2" fill="#F57A78" stroke="#9F2E2D" strokeWidth="2" />
        </>
      );
    }

    case 'gingerbread-woman': {
      return (
        <>
          {/* Cookie head */}
          <circle cx="32" cy="32" r="18" fill={GINGER_FILL} stroke={GINGER_DARK} strokeWidth="2.4" />
          {/* Wavy white icing hair bangs */}
          <path
            d="M14.2 30.2C14.8 19.6 22.5 13.6 32 13.6c9.5 0 17.2 6 17.8 16.6-2.4-2-5.4-2.2-7.8-0.2-2.6-2.5-6.6-2.5-10 0-3.4-2.5-7.4-2.5-10 0-2.4-2-5.4-1.8-7.8 0.2z"
            fill="#FFFDF9"
            stroke="#C9B8A9"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Sweet pink bow on top */}
          <g transform="rotate(14 40 15.5)">
            <path d="M40 15.5L31.5 11c-1.5-0.8-3 0.3-3 2v5c0 1.7 1.5 2.8 3 2z" fill="#F06E9C" stroke="#A63862" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M40 15.5L48.5 11c1.5-0.8 3 0.3 3 2v5c0 1.7-1.5 2.8-3 2z" fill="#F06E9C" stroke="#A63862" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="40" cy="15.5" r="3.4" fill="#F89AB9" stroke="#A63862" strokeWidth="1.8" />
          </g>
          {/* Rosy cheeks */}
          <circle cx="21" cy="37.2" r="3.6" fill={CHEEK_PINK} opacity="0.72" />
          <circle cx="43" cy="37.2" r="3.6" fill={CHEEK_PINK} opacity="0.72" />
          {/* Tiny eyelashes & shiny eyes */}
          <path d="M21.8 29.8l-1.8-1.5M23.5 28.6l-0.8-1.8M42.2 29.8l1.8-1.5M40.5 28.6l0.8-1.8" stroke={GINGER_DARK} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="25" cy="32" r="3" fill={EYE_INK} />
          <circle cx="26.1" cy="30.8" r="1.15" fill="#FFFFFF" />
          <circle cx="39" cy="32" r="3" fill={EYE_INK} />
          <circle cx="40.1" cy="30.8" r="1.15" fill="#FFFFFF" />
          {/* Cute button dot nose */}
          <circle cx="32" cy="36" r="1.6" fill="#F06E9C" />
          {/* Joyful white icing smile */}
          <path d="M23.8 39.2c2.5 4.8 13.9 4.8 16.4 0" stroke="#FFFDF9" strokeWidth="3.1" strokeLinecap="round" fill="none" />
          {/* Pearl icing necklace */}
          <circle cx="24" cy="49.5" r="2.2" fill="#FFFDF9" stroke="#C9B8A9" strokeWidth="1" />
          <circle cx="29.3" cy="51.2" r="2.2" fill="#FFFDF9" stroke="#C9B8A9" strokeWidth="1" />
          <circle cx="34.7" cy="51.2" r="2.2" fill="#FFFDF9" stroke="#C9B8A9" strokeWidth="1" />
          <circle cx="40" cy="49.5" r="2.2" fill="#FFFDF9" stroke="#C9B8A9" strokeWidth="1" />
        </>
      );
    }

    case 'mother-gothel': {
      return (
        <>
          {/* Voluminous dark curly/wavy hair silhouette */}
          <path
            d="M32 5.2c5.4 0 9.6 2.8 11.4 6.5 4.4 0.3 8.2 3.8 8.6 8.5 2.8 2.2 3.8 6.4 2.4 10 2.5 2.8 3.2 7.2 1.2 10.8 1.4 3.4 0 7.6-3.4 9.5L47 52H17l-5.2-1.5c-3.4-1.9-4.8-6.1-3.4-9.5-2-3.6-1.3-8 1.2-10.8-1.4-3.6-0.4-7.8 2.4-10 0.4-4.7 4.2-8.2 8.6-8.5 1.8-3.7 6-6.5 11.4-6.5z"
            fill={GOTHEL_HAIR}
          />
          {/* Soft charcoal curl highlights */}
          <path d="M16 18c2-3.6 5.8-5.4 9.5-4.4M40.5 13.6c3.8-1 7.6 0.8 9.2 4.4M12.5 31c0.8-2.6 2.8-4.2 5-4.2M46.5 26.8c2.2 0 4.2 1.6 5 4.2M13.5 42c1.2 2.4 3.6 3.8 6.2 3.4M44.3 45.4c2.6 0.4 5-1 6.2-3.4" stroke={GOTHEL_HAIR_HI} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          {/* Dark cloak shoulders & wine-red renaissance collar */}
          <path
            d="M14 54.5c1.8-6.8 8.5-9.5 18-9.5s16.2 2.7 18 9.5v2.5H14z"
            fill="#2B1B28"
            stroke="#1C111A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 47.6c3.5-2.6 7.5-3.6 11.5-3.6s8 1 11.5 3.6L39 57H25z"
            fill={GOTHEL_WINE}
            stroke={GOTHEL_WINE_DARK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Neck */}
          <rect x="27.5" y="40.5" width="9" height="8" rx="3.5" fill={GOTHEL_SKIN} stroke={GOTHEL_SKIN_DARK} strokeWidth="1.6" />
          {/* Fair warm storybook face */}
          <ellipse cx="32" cy="30.8" rx="13.5" ry="14.5" fill={GOTHEL_SKIN} stroke={GOTHEL_SKIN_DARK} strokeWidth="2" />
          {/* Graceful framing curl bangs */}
          <path
            d="M18.2 29.8c0.8-6.8 5.2-11.6 11.4-12.6-2.4 3-3.4 5.8-2.8 8.4-2.8-1.4-5.8-0.6-8.6 4.2z"
            fill={GOTHEL_HAIR}
          />
          <path
            d="M45.8 29.8c-0.8-6.8-5.2-11.6-11.4-12.6 2.4 3 3.4 5.8 2.8 8.4 2.8-1.4 5.8-0.6 8.6 4.2z"
            fill={GOTHEL_HAIR}
          />
          {/* Soft forehead highlight */}
          <ellipse cx="29.5" cy="22.8" rx="4.2" ry="1.8" fill="#FFFFFF" opacity="0.3" transform="rotate(-12 29.5 22.8)" />
          {/* Warm rosy cheeks */}
          <ellipse cx="23.5" cy="34.5" rx="3.1" ry="2.2" fill="#F29EA6" opacity="0.58" />
          <ellipse cx="40.5" cy="34.5" rx="3.1" ry="2.2" fill="#F29EA6" opacity="0.58" />
          {/* Expressive arched dark eyebrows */}
          <path d="M22.2 25.2c2.2-2.2 5-2.2 7.2-0.4" stroke={GOTHEL_HAIR} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M34.6 24.4c2.4-2.1 5.2-2 7.2 0.2" stroke={GOTHEL_HAIR} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          {/* Friendly bright eyes */}
          <circle cx="26.2" cy="29.6" r="2.7" fill={EYE_INK} />
          <circle cx="27.2" cy="28.6" r="1.05" fill="#FFFFFF" />
          <path d="M23.4 28.4c1.6-1.2 4-1.2 5.4-0.2" stroke={GOTHEL_HAIR} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <circle cx="37.8" cy="29.6" r="2.7" fill={EYE_INK} />
          <circle cx="38.8" cy="28.6" r="1.05" fill="#FFFFFF" />
          <path d="M35.2 28.2c1.4-1 3.8-1 5.4 0.2" stroke={GOTHEL_HAIR} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* Cute delicate nose */}
          <path d="M31.6 32.8c0.8 1.2 1.2 1.8 0 2.1" stroke="#C58F79" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* Confident playful smirk / smile */}
          <path d="M27.4 38.2c2.4 2.4 7.2 2.2 9.8-1.4" stroke="#A63551" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          {/* Gold collar trim & brooch */}
          <path d="M21 47.4c3.6 2.8 7.4 4.2 11 4.2s7.4-1.4 11-4.2" stroke={GOTHEL_GOLD} strokeWidth="2" strokeLinecap="round" fill="none" />
          <ellipse cx="32" cy="52" rx="4.2" ry="3.6" fill={GOTHEL_GOLD} stroke={GOTHEL_GOLD_DARK} strokeWidth="1.4" />
          <ellipse cx="32" cy="52" rx="2.1" ry="1.8" fill="#A9244A" />
        </>
      );
    }
    default: {
      return null;
    }
  }
}

export function FigureAvatar({
  figure = 'elephant',
  color = 'blue',
  size = 44,
  className,
}: {
  figure?: FigureType;
  color?: ElephantColor;
  size?: number;
  className?: string;
}) {
  if (isDisneyFigure(figure)) {
    return <DisneyFigureAvatar figure={figure} size={size} className={className} />;
  }
  if (isDisneyExtraFigure(figure)) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <DisneyExtraAvatar figure={figure} />
      </svg>
    );
  }
  if (isPokemonFigure(figure)) {
    return <PokemonFigureAvatar figure={figure} size={size} className={className} />;
  }
  if (isWorldFigureA(figure)) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <WorldFigureAAvatar figure={figure} />
      </svg>
    );
  }
  if (isWorldFigureB(figure)) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <WorldFigureBAvatar figure={figure} />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {renderAvatarArtwork(figure, color)}
    </svg>
  );
}

export function MiniElephant({
  color,
  size = 44,
  className,
}: {
  color: ElephantColor;
  size?: number;
  className?: string;
}) {
  return <FigureAvatar figure="elephant" color={color} size={size} className={className} />;
}

const CROWN_TOP_OFFSET: Record<FigureType, number> = {
  elephant: -57,
  lion: -59,
  bunny: -66,
  frog: -53,
  cat: -58,
  unicorn: -66,
  'gingerbread-man': -57,
  'gingerbread-woman': -60,
  'mother-gothel': -61,
  ...DISNEY_CROWN_OFFSETS,
  ...DISNEY_EXTRA_CROWN_OFFSETS,
  ...POKEMON_CROWN_OFFSETS,
  ...WORLD_A_CROWN_OFFSETS,
  ...WORLD_B_CROWN_OFFSETS,
};

function renderFullBodyFigure(figure: FigureType, color: ElephantColor) {
  if (isDisneyFigure(figure)) {
    return <DisneyBoardBody figure={figure} />;
  }
  if (isDisneyExtraFigure(figure)) {
    return <DisneyExtraBody figure={figure} />;
  }
  if (isPokemonFigure(figure)) {
    return <PokemonBoardBody figure={figure} />;
  }
  if (isWorldFigureA(figure)) {
    return <WorldFigureABody figure={figure} />;
  }
  if (isWorldFigureB(figure)) {
    return <WorldFigureBBody figure={figure} />;
  }
  switch (figure) {
    case 'elephant': {
      const palette = ELEPHANT_COLOR_META[color];
      return (
        <>
          {/* Wagging tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <path
              d="M-13 -16 Q-21 -14 -20 -7"
              stroke={palette.darkHex}
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="-20" cy="-6.5" r="2.2" fill={palette.darkHex} />
          </g>
          {/* Feet */}
          <rect x="-12" y="-11" width="9" height="12" rx="4.2" fill={palette.darkHex} />
          <rect x="2.5" y="-11" width="9" height="12" rx="4.2" fill={palette.darkHex} />
          <circle cx="-9" cy="-1.5" r="1.3" fill={palette.lightHex} opacity="0.7" />
          <circle cx="-5.5" cy="-1.5" r="1.3" fill={palette.lightHex} opacity="0.7" />
          <circle cx="5.5" cy="-1.5" r="1.3" fill={palette.lightHex} opacity="0.7" />
          <circle cx="9" cy="-1.5" r="1.3" fill={palette.lightHex} opacity="0.7" />
          {/* Chubby body */}
          <ellipse cx="-1" cy="-19" rx="14.8" ry="12.5" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.2" />
          <ellipse cx="-1" cy="-17" rx="8" ry="6.2" fill={palette.lightHex} opacity="0.32" />
          {/* Left flapping ear */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <ellipse cx="-5.5" cy="-36" rx="9.8" ry="11.5" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.1" />
            <ellipse cx="-5.5" cy="-36" rx="6" ry="7.8" fill={palette.earHex} />
          </g>
          {/* Right flapping ear */}
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <ellipse cx="14.5" cy="-34" rx="9.2" ry="10.8" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.1" />
            <ellipse cx="14.5" cy="-34" rx="5.6" ry="7.2" fill={palette.earHex} />
          </g>
          {/* Hair tuft */}
          <path d="M2 -49.5c0.5-3.2 2.4-4 3.4-1.8 1.2-1.8 3 0 2 2.6" stroke={palette.darkHex} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Head */}
          <circle cx="4.5" cy="-36" r="13.2" fill={palette.hex} stroke={palette.darkHex} strokeWidth="2.2" />
          <ellipse cx="0.5" cy="-43.5" rx="5.2" ry="2.6" fill="#FFFFFF" opacity="0.28" transform="rotate(-18 0.5 -43.5)" />
          {/* Cheek */}
          <circle cx="10.8" cy="-31.5" r="2.7" fill={CHEEK_PINK} opacity="0.65" />
          {/* Eye with blink */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="9.2" cy="-37.5" r="2.5" fill={EYE_INK} />
            <circle cx="10.1" cy="-38.4" r="0.95" fill="#FFFFFF" />
          </g>
          {/* Cheerful swaying trunk */}
          <g
            className="ea-anim-trunk"
            style={{ transformBox: 'fill-box', transformOrigin: 'left top' }}
          >
            <path
              d="M14 -33.5 Q25.5 -32.5 24.5 -21.5 Q23.5 -15.5 18.5 -16.5 Q15.5 -17.5 16.5 -20.5"
              fill="none"
              stroke={palette.darkHex}
              strokeWidth="7.4"
              strokeLinecap="round"
            />
            <path
              d="M14 -33.5 Q25.5 -32.5 24.5 -21.5 Q23.5 -15.5 18.5 -16.5 Q15.5 -17.5 16.5 -20.5"
              fill="none"
              stroke={palette.hex}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </g>
        </>
      );
    }

    case 'lion': {
      return (
        <>
          {/* Tufted wagging tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path d="M-11 -13 Q-22 -17 -20 -28" stroke="#9B5611" strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M-11 -13 Q-22 -17 -20 -28" stroke="#F8CD62" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M-20 -27c-3.5-1.5-4.5-5.5-0.8-6.8 3.2-1 4.8 3.5 0.8 6.8z" fill="#D97E1B" stroke="#8F4C10" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          {/* Seated golden body */}
          <ellipse cx="0" cy="-14.5" rx="12.5" ry="12" fill="#F8CD62" stroke="#8F4C10" strokeWidth="2.2" />
          <ellipse cx="0" cy="-13.5" rx="7.2" ry="7.8" fill="#FFF3D8" opacity="0.88" />
          {/* Cute golden paws */}
          <ellipse cx="-8" cy="-2" rx="5.2" ry="4" fill="#F8CD62" stroke="#8F4C10" strokeWidth="2" />
          <ellipse cx="8" cy="-2" rx="5.2" ry="4" fill="#F8CD62" stroke="#8F4C10" strokeWidth="2" />
          <path d="M-9.5 -2v1.6M-6.5 -2v1.6M6.5 -2v1.6M9.5 -2v1.6" stroke="#8F4C10" strokeWidth="1.2" strokeLinecap="round" />
          {/* Fluffy amber mane */}
          <path
            d="M0 -55c3 0 5 1.8 6 3.5 2.2-1.2 5.2-0.7 6.8 1.5 1.6 2 1.4 4.6 0.6 6.4 2.2 1.2 3.8 3.5 3.8 6.3 0 2.8-1.5 5-3.4 6.1 1 2.2 0.5 5.1-1.6 6.9-2 1.6-4.6 1.6-6.6 0.8-1.1 2.3-3.2 3.8-5.6 3.8s-4.5-1.5-5.6-3.8c-2 0.8-4.6 0.8-6.6-0.8-2.1-1.8-2.6-4.7-1.6-6.9-1.9-1.1-3.4-3.3-3.4-6.1 0-2.8 1.6-5.1 3.8-6.3-0.8-1.8-1-4.4 0.6-6.4 1.6-2.2 4.6-2.7 6.8-1.5 1-1.7 3-3.5 6-3.5z"
            fill="#E38E25"
            stroke="#8F4C10"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Ears */}
          <circle cx="-11" cy="-46" r="4.6" fill="#F8CD62" stroke="#8F4C10" strokeWidth="1.9" />
          <circle cx="-11" cy="-46" r="2.3" fill="#FAD2A8" />
          <circle cx="11" cy="-46" r="4.6" fill="#F8CD62" stroke="#8F4C10" strokeWidth="1.9" />
          <circle cx="11" cy="-46" r="2.3" fill="#FAD2A8" />
          {/* Cub face */}
          <ellipse cx="0" cy="-34.5" rx="12.5" ry="11.4" fill="#F8CD62" stroke="#8F4C10" strokeWidth="2.1" />
          <ellipse cx="0" cy="-29.5" rx="6.6" ry="4.4" fill="#FFF3D8" />
          <circle cx="-8.5" cy="-31.5" r="2.4" fill={CHEEK_PINK} opacity="0.62" />
          <circle cx="8.5" cy="-31.5" r="2.4" fill={CHEEK_PINK} opacity="0.62" />
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-5.2" cy="-36.2" r="2.4" fill={EYE_INK} />
            <circle cx="-4.3" cy="-37" r="0.9" fill="#FFFFFF" />
            <circle cx="5.2" cy="-36.2" r="2.4" fill={EYE_INK} />
            <circle cx="6.1" cy="-37" r="0.9" fill="#FFFFFF" />
          </g>
          {/* Nose & happy smile */}
          <path d="M-2.6 -32.2c0-0.9 1.2-1.3 2.6-1.3s2.6 0.4 2.6 1.3c0 1.1-1.6 2.3-2.6 2.3s-2.6-1.2-2.6-2.3z" fill="#7D421B" />
          <path d="M0 -29.9v1.1M-3.4 -28.4c1.1 1.4 2.4 1.4 3.4 0.1 1 1.3 2.3 1.3 3.4-0.1" stroke="#6F3815" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'bunny': {
      return (
        <>
          {/* Fluffy cotton tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <circle cx="-13" cy="-10.5" r="5" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="1.9" />
          </g>
          {/* Body */}
          <ellipse cx="0" cy="-14.5" rx="12.2" ry="12.8" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2.1" />
          <ellipse cx="0.5" cy="-13.5" rx="6.6" ry="7.8" fill="#FCEBF1" opacity="0.82" />
          {/* Cute big bunny feet */}
          <ellipse cx="-7.5" cy="-1.5" rx="5.8" ry="3.6" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2" />
          <ellipse cx="7.5" cy="-1.5" rx="5.8" ry="3.6" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2" />
          <ellipse cx="-8" cy="-1.4" rx="2.6" ry="1.4" fill="#F8B5C8" opacity="0.65" />
          <ellipse cx="8" cy="-1.4" rx="2.6" ry="1.4" fill="#F8B5C8" opacity="0.65" />
          {/* Tall twitching ears */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
          >
            <g transform="rotate(-10 -6 -43)">
              <ellipse cx="-6.5" cy="-50.5" rx="4.9" ry="11.5" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2" />
              <ellipse cx="-6.5" cy="-50" rx="2.6" ry="7.8" fill="#F8B5C8" />
            </g>
          </g>
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
          >
            <g transform="rotate(18 7 -43)">
              <ellipse cx="7.5" cy="-50" rx="4.8" ry="11.2" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2" />
              <ellipse cx="7.5" cy="-49.5" rx="2.5" ry="7.4" fill="#F8B5C8" />
            </g>
          </g>
          {/* Head */}
          <ellipse cx="0" cy="-34" rx="13.2" ry="11.4" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="2.1" />
          {/* Cheeks */}
          <ellipse cx="-8.5" cy="-30.5" rx="2.9" ry="2.1" fill={CHEEK_PINK} opacity="0.68" />
          <ellipse cx="8.5" cy="-30.5" rx="2.9" ry="2.1" fill={CHEEK_PINK} opacity="0.68" />
          {/* Eyes with blink */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-5.2" cy="-35.5" r="2.4" fill={EYE_INK} />
            <circle cx="-4.3" cy="-36.4" r="0.9" fill="#FFFFFF" />
            <circle cx="5.2" cy="-35.5" r="2.4" fill={EYE_INK} />
            <circle cx="6.1" cy="-36.4" r="0.9" fill="#FFFFFF" />
          </g>
          {/* Button nose & smile */}
          <ellipse cx="0" cy="-32" rx="2.4" ry="1.7" fill="#F08AA8" stroke="#A6536E" strokeWidth="1.2" />
          <path d="M0 -30.3v1.1M-2.8 -28.8c0.9 1.2 2 1.2 2.8-0.1 0.8 1.3 1.9 1.3 2.8 0.1" stroke="#6E5A54" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* Tiny whiskers */}
          <path d="M-10.5 -32.2l-3.8-0.8M-10.5 -29.8l-3.6 0.6M10.5 -32.2l3.8-0.8M10.5 -29.8l3.6 0.6" stroke="#8C7770" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
          {/* Little waving front paw */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <ellipse cx="10.5" cy="-16.5" rx="4.4" ry="3.2" fill="#FFFDF9" stroke="#7E6B64" strokeWidth="1.8" transform="rotate(-22 10.5 -16.5)" />
          </g>
        </>
      );
    }

    case 'frog': {
      return (
        <>
          {/* Back bent hopping legs */}
          <ellipse cx="-14" cy="-6.5" rx="7.2" ry="5.5" fill="#52B55A" stroke="#2D7035" strokeWidth="2.1" transform="rotate(-16 -14 -6.5)" />
          <ellipse cx="14" cy="-6.5" rx="7.2" ry="5.5" fill="#52B55A" stroke="#2D7035" strokeWidth="2.1" transform="rotate(16 14 -6.5)" />
          {/* Webbed toes */}
          <ellipse cx="-16" cy="-1.2" rx="5.6" ry="2.6" fill="#63C66A" stroke="#2D7035" strokeWidth="1.8" />
          <ellipse cx="16" cy="-1.2" rx="5.6" ry="2.6" fill="#63C66A" stroke="#2D7035" strokeWidth="1.8" />
          {/* Chubby green body */}
          <ellipse cx="0" cy="-15.5" rx="14.5" ry="13.5" fill="#63C66A" stroke="#2D7035" strokeWidth="2.2" />
          {/* Soft pale belly */}
          <ellipse cx="0" cy="-13" rx="9.2" ry="8.5" fill="#D5F4CF" />
          {/* Little waving frog hand */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M12 -18 Q18 -23 19 -28" stroke="#2D7035" strokeWidth="4.6" strokeLinecap="round" fill="none" />
            <path d="M12 -18 Q18 -23 19 -28" stroke="#63C66A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <circle cx="19" cy="-28.8" r="2.6" fill="#63C66A" stroke="#2D7035" strokeWidth="1.5" />
          </g>
          {/* Left resting arm */}
          <path d="M-11 -16 Q-14 -8 -7 -1.8" stroke="#2D7035" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M-11 -16 Q-14 -8 -7 -1.8" stroke="#63C66A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <ellipse cx="-6.8" cy="-1.2" rx="4.2" ry="2.2" fill="#63C66A" stroke="#2D7035" strokeWidth="1.6" />
          {/* Big perched eye domes */}
          <circle cx="-9.5" cy="-42.5" r="7.4" fill="#63C66A" stroke="#2D7035" strokeWidth="2.1" />
          <circle cx="9.5" cy="-42.5" r="7.4" fill="#63C66A" stroke="#2D7035" strokeWidth="2.1" />
          {/* Wide frog head */}
          <ellipse cx="0" cy="-31.5" rx="16.8" ry="12" fill="#63C66A" stroke="#2D7035" strokeWidth="2.2" />
          <ellipse cx="-9.5" cy="-39" rx="5.6" ry="4" fill="#63C66A" />
          <ellipse cx="9.5" cy="-39" rx="5.6" ry="4" fill="#63C66A" />
          {/* Glossy eyes with blink */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-9.5" cy="-42.8" r="5" fill="#FFFFFF" stroke="#2D7035" strokeWidth="1.6" />
            <circle cx="-8.8" cy="-42.8" r="2.7" fill={EYE_INK} />
            <circle cx="-7.8" cy="-43.9" r="1" fill="#FFFFFF" />
            <circle cx="9.5" cy="-42.8" r="5" fill="#FFFFFF" stroke="#2D7035" strokeWidth="1.6" />
            <circle cx="8.8" cy="-42.8" r="2.7" fill={EYE_INK} />
            <circle cx="9.8" cy="-43.9" r="1" fill="#FFFFFF" />
          </g>
          {/* Nostrils, rosy cheeks, wide happy smile */}
          <circle cx="-2.6" cy="-33.2" r="1" fill="#2D7035" />
          <circle cx="2.6" cy="-33.2" r="1" fill="#2D7035" />
          <ellipse cx="-10.8" cy="-29.2" rx="3.2" ry="2.2" fill={CHEEK_PINK} opacity="0.68" />
          <ellipse cx="10.8" cy="-29.2" rx="3.2" ry="2.2" fill={CHEEK_PINK} opacity="0.68" />
          <path d="M-9.5 -28.6c3 4.2 16 4.2 19 0" stroke="#255A2B" strokeWidth="2.1" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'cat': {
      return (
        <>
          {/* Swishing tabby tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path d="M-11 -11 Q-23 -15 -22 -28 Q-21 -34 -16 -33" stroke="#944C17" strokeWidth="6.4" strokeLinecap="round" fill="none" />
            <path d="M-11 -11 Q-23 -15 -22 -28 Q-21 -34 -16 -33" stroke="#F29544" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d="M-21.5 -24l3.2 0.8M-22 -28.5l3.2 0.4" stroke="#B65B1C" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          {/* Body */}
          <ellipse cx="0" cy="-14" rx="12" ry="12.5" fill="#F29544" stroke="#944C17" strokeWidth="2.1" />
          <ellipse cx="0" cy="-13" rx="6.6" ry="7.6" fill="#FFF3E1" />
          {/* Orange paws */}
          <ellipse cx="-6.8" cy="-1.6" rx="4.8" ry="3.4" fill="#F29544" stroke="#944C17" strokeWidth="1.9" />
          <ellipse cx="6.8" cy="-1.6" rx="4.8" ry="3.4" fill="#F29544" stroke="#944C17" strokeWidth="1.9" />
          <ellipse cx="-6.8" cy="-1.3" rx="2.4" ry="1.4" fill="#FFF3E1" opacity="0.7" />
          <ellipse cx="6.8" cy="-1.3" rx="2.4" ry="1.4" fill="#FFF3E1" opacity="0.7" />
          {/* Red collar & golden bell */}
          <path d="M-10 -24c3.2 2.4 16.8 2.4 20 0" stroke="#DF4847" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          <circle cx="0" cy="-21.4" r="3.6" fill="#F7C948" stroke="#A97A12" strokeWidth="1.5" />
          <circle cx="0" cy="-21" r="0.9" fill="#8C620D" />
          {/* Pointy ears */}
          <path d="M-13 -40L-14 -52c-0.1-1.3 1.4-2.1 2.4-1.3L-3.5 -46z" fill="#F29544" stroke="#944C17" strokeWidth="2" strokeLinejoin="round" />
          <path d="M-11.2 -41.8L-11.5 -49l5.5 4z" fill="#F9B5C2" />
          <path d="M13 -40L14 -52c0.1-1.3-1.4-2.1-2.4-1.3L3.5 -46z" fill="#F29544" stroke="#944C17" strokeWidth="2" strokeLinejoin="round" />
          <path d="M11.2 -41.8L11.5 -49l-5.5 4z" fill="#F9B5C2" />
          {/* Head */}
          <ellipse cx="0" cy="-35.5" rx="14" ry="11.8" fill="#F29544" stroke="#944C17" strokeWidth="2.1" />
          {/* Forehead stripes */}
          <path d="M0 -47v4.5M-4.5 -46l1 3.6M4.5 -46l-1 3.6" stroke="#B65B1C" strokeWidth="2" strokeLinecap="round" />
          {/* Muzzle & rosy cheeks */}
          <ellipse cx="0" cy="-30.8" rx="6.2" ry="4" fill="#FFF3E1" />
          <circle cx="-8.8" cy="-32" r="2.5" fill={CHEEK_PINK} opacity="0.62" />
          <circle cx="8.8" cy="-32" r="2.5" fill={CHEEK_PINK} opacity="0.62" />
          {/* Blink eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-5.5" cy="-36.8" r="2.4" fill={EYE_INK} />
            <circle cx="-4.6" cy="-37.7" r="0.9" fill="#FFFFFF" />
            <circle cx="5.5" cy="-36.8" r="2.4" fill={EYE_INK} />
            <circle cx="6.4" cy="-37.7" r="0.9" fill="#FFFFFF" />
          </g>
          {/* Nose, smile, whiskers */}
          <path d="M-2.2 -33c0-0.8 1-1.1 2.2-1.1s2.2 0.3 2.2 1.1c0 0.9-1.3 2-2.2 2s-2.2-1.1-2.2-2z" fill="#EC7E9C" stroke="#A64E67" strokeWidth="1" />
          <path d="M0 -31v1M-3 -29.6c1 1.1 2.2 1.1 3-0.2 0.8 1.3 2 1.3 3 0.2" stroke="#6F3815" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M-11 -32.2l-4-0.9M-11 -30l-3.8 0.8M11 -32.2l4-0.9M11 -30l3.8 0.8" stroke="#6F3815" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
        </>
      );
    }

    case 'unicorn': {
      return (
        <>
          {/* Pastel rainbow wagging tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right top' }}
          >
            <path d="M-12 -18c-7 1-11 7-9 13 3.5 0.5 6.8-1 8.5-4z" fill="#F694C1" stroke="#84708C" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-11 -14c-6 2.2-8.2 7.2-5.5 11.5 3.6-0.2 6.5-2.5 7.5-6z" fill="#7BDFF2" stroke="#84708C" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-10 -12c-4 3-4.6 7-2.2 9.5 3-1 4.5-3.4 4.8-6.4z" fill="#F9DC5C" stroke="#84708C" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          {/* Legs & golden pastel hooves */}
          <rect x="-10" y="-11" width="6.2" height="11.5" rx="3" fill="#FFFDFB" stroke="#84708C" strokeWidth="1.9" />
          <rect x="4" y="-11" width="6.2" height="11.5" rx="3" fill="#FFFDFB" stroke="#84708C" strokeWidth="1.9" />
          <path d="M-10 -3.2h6.2v2.2c0 1.2-1 2-2.2 2h-1.8c-1.2 0-2.2-0.8-2.2-2z" fill="#E8C2F8" stroke="#84708C" strokeWidth="1.5" />
          <path d="M4 -3.2h6.2v2.2c0 1.2-1 2-2.2 2h-1.8c-1.2 0-2.2-0.8-2.2-2z" fill="#E8C2F8" stroke="#84708C" strokeWidth="1.5" />
          {/* Snowy pony body */}
          <ellipse cx="0" cy="-16.5" rx="13" ry="11.2" fill="#FFFDFB" stroke="#84708C" strokeWidth="2.1" />
          {/* Back rainbow mane locks */}
          <path d="M-10 -36c-6 1.5-8 6.5-5.5 11.2 2.4 1.6 5.2 0.8 6.4-1.5z" fill="#8CE5B7" stroke="#84708C" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M-11 -42c-5.5 1.8-7.4 6.6-4.8 10.6 2.5 1.5 5 0.5 6.2-1.8z" fill="#F694C1" stroke="#84708C" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Ears */}
          <path d="M-10 -43L-13 -53c-0.4-1.3 1-2.2 2-1.4L-4 -48.5z" fill="#FFFDFB" stroke="#84708C" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M-9.3 -45L-11 -51l4.4 3.5z" fill="#F9B8D0" />
          <path d="M10 -43L13 -53c0.4-1.3-1-2.2-2-1.4L4 -48.5z" fill="#FFFDFB" stroke="#84708C" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M9.3 -45L11 -51l-4.4 3.5z" fill="#F9B8D0" />
          {/* Golden spiral horn */}
          <path d="M-3.8 -46.5L0 -61L3.8 -46.5z" fill="#F9D55C" stroke="#B48112" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M-2.2 -52l3.8-1.6M-3 -48.8l5.2-2.1M-1.2 -55.4l2.2-1" stroke="#B48112" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
          {/* Twinkling horn sparkles */}
          <g
            className="ea-anim-horn-sparkle"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <path d="M8.5 -57l0.9 2 2 0.9-2 0.9-0.9 2-0.9-2-2-0.9 2-0.9z" fill="#F9DC5C" stroke="#C58E0D" strokeWidth="0.6" />
            <circle cx="-7.5" cy="-57.5" r="1.4" fill="#F694C1" />
          </g>
          {/* Head */}
          <ellipse cx="0" cy="-35.5" rx="13.2" ry="11.6" fill="#FFFDFB" stroke="#84708C" strokeWidth="2.1" />
          {/* Rainbow forelock */}
          <path d="M-7 -46c1.4-3.4 5.2-4.6 7.8-2.2-1.6 2.8-4.6 4-7.8 2.2z" fill="#F9DC5C" stroke="#84708C" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M0 -46.6c3-2.6 7-1.4 8.6 2-3.2 1.8-6.4 1-8.6-2z" fill="#7BDFF2" stroke="#84708C" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-4.5 -45c2.2-1.8 5.4-1.6 7.4 0.8-2.4 1.8-5.4 1.6-7.4-0.8z" fill="#F694C1" stroke="#84708C" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Rosy cheeks & muzzle */}
          <ellipse cx="-8.2" cy="-32" rx="2.8" ry="2" fill="#FFA4C4" opacity="0.65" />
          <ellipse cx="8.2" cy="-32" rx="2.8" ry="2" fill="#FFA4C4" opacity="0.65" />
          <ellipse cx="0" cy="-28.8" rx="5.6" ry="3.4" fill="#FCEBF3" opacity="0.85" />
          {/* Blink eyes with lashes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <path d="M-7.8 -37.2l-1.5-1.2M7.8 -37.2l1.5-1.2" stroke="#3F3245" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="-5.2" cy="-35.8" r="2.4" fill={EYE_INK} />
            <circle cx="-4.3" cy="-36.7" r="0.95" fill="#FFFFFF" />
            <circle cx="5.2" cy="-35.8" r="2.4" fill={EYE_INK} />
            <circle cx="6.1" cy="-36.7" r="0.95" fill="#FFFFFF" />
          </g>
          <path d="M-2.2 -27.8c1.4 1.2 3 1.2 4.4 0" stroke="#9B6E86" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'gingerbread-man': {
      return (
        <>
          {/* Left arm */}
          <path d="M-9 -20L-18 -14" stroke={GINGER_DARK} strokeWidth="9.6" strokeLinecap="round" />
          <path d="M-9 -20L-18 -14" stroke={GINGER_FILL} strokeWidth="5.4" strokeLinecap="round" />
          {/* Icing wrist zigzag left */}
          <path d="M-16.5 -18.2l1.5 2.4-1.2 2.2" stroke="#FFFDF9" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Right waving arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M9 -20L18.5 -27.5" stroke={GINGER_DARK} strokeWidth="9.6" strokeLinecap="round" />
            <path d="M9 -20L18.5 -27.5" stroke={GINGER_FILL} strokeWidth="5.4" strokeLinecap="round" />
            <path d="M14 -26.5l1.8 2 2.4-0.6" stroke="#FFFDF9" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          {/* Legs */}
          <path d="M-6 -10L-8.5 -2.5" stroke={GINGER_DARK} strokeWidth="10.4" strokeLinecap="round" />
          <path d="M-6 -10L-8.5 -2.5" stroke={GINGER_FILL} strokeWidth="6" strokeLinecap="round" />
          <path d="M6 -10L8.5 -2.5" stroke={GINGER_DARK} strokeWidth="10.4" strokeLinecap="round" />
          <path d="M6 -10L8.5 -2.5" stroke={GINGER_FILL} strokeWidth="6" strokeLinecap="round" />
          {/* Ankle icing zigzags */}
          <path d="M-11 -4.5l2 1.4 2.2-1.4M6.8 -4.5l2 1.4 2.2-1.4" stroke="#FFFDF9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Cookie torso */}
          <ellipse cx="0" cy="-16.5" rx="11.2" ry="11.8" fill={GINGER_FILL} stroke={GINGER_DARK} strokeWidth="2.2" />
          {/* Colorful candy buttons */}
          <circle cx="0" cy="-18.5" r="2.7" fill="#58B970" stroke="#2D753E" strokeWidth="1.2" />
          <circle cx="0" cy="-11.5" r="2.7" fill="#4EA3E3" stroke="#276999" strokeWidth="1.2" />
          {/* Red bow tie */}
          <path d="M0 -25.8L-7 -29.2c-1.1-0.5-2.3 0.3-2.3 1.5v3.8c0 1.2 1.2 2 2.3 1.5z" fill="#EE5D5B" stroke="#9F2E2D" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M0 -25.8L7 -29.2c1.1-0.5 2.3 0.3 2.3 1.5v3.8c0 1.2-1.2 2-2.3 1.5z" fill="#EE5D5B" stroke="#9F2E2D" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="0" cy="-25.8" r="2.4" fill="#F57A78" stroke="#9F2E2D" strokeWidth="1.4" />
          {/* Head */}
          <circle cx="0" cy="-38.5" r="13.2" fill={GINGER_FILL} stroke={GINGER_DARK} strokeWidth="2.2" />
          <ellipse cx="-4.5" cy="-45" rx="4.5" ry="2.2" fill={GINGER_LIGHT} opacity="0.6" transform="rotate(-14 -4.5 -45)" />
          {/* Wavy white icing hair */}
          <path
            d="M-10.2 -44.2c2.6-3.4 6.2-5.2 10.2-5.2s7.6 1.8 10.2 5.2c-1.8 1.2-3.4 1-4.6-0.2-1.6 1.8-3.6 1.8-5.6 0-2 1.8-4 1.8-5.6 0-1.2 1.2-2.8 1.4-4.6 0.2z"
            fill="#FFFDF9"
            stroke="#C9B8A9"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Cheeks, blink eyes, icing smile */}
          <circle cx="-7.8" cy="-35.2" r="2.5" fill={CHEEK_PINK} opacity="0.68" />
          <circle cx="7.8" cy="-35.2" r="2.5" fill={CHEEK_PINK} opacity="0.68" />
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-5" cy="-39.2" r="2.4" fill={EYE_INK} />
            <circle cx="-4.1" cy="-40.1" r="0.95" fill="#FFFFFF" />
            <circle cx="5" cy="-39.2" r="2.4" fill={EYE_INK} />
            <circle cx="5.9" cy="-40.1" r="0.95" fill="#FFFFFF" />
          </g>
          <path d="M-6 -33.6c2 3.6 10 3.6 12 0" stroke="#FFFDF9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'gingerbread-woman': {
      return (
        <>
          {/* Left arm */}
          <path d="M-9 -21L-17.5 -15" stroke={GINGER_DARK} strokeWidth="9.2" strokeLinecap="round" />
          <path d="M-9 -21L-17.5 -15" stroke={GINGER_FILL} strokeWidth="5.2" strokeLinecap="round" />
          <path d="M-16 -19l1.4 2.2-1.1 2" stroke="#FFFDF9" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Right waving arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M9 -21L18 -28" stroke={GINGER_DARK} strokeWidth="9.2" strokeLinecap="round" />
            <path d="M9 -21L18 -28" stroke={GINGER_FILL} strokeWidth="5.2" strokeLinecap="round" />
            <path d="M13.5 -27l1.8 1.8 2.2-0.5" stroke="#FFFDF9" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          {/* Legs */}
          <path d="M-5.5 -8L-7 -2" stroke={GINGER_DARK} strokeWidth="9.4" strokeLinecap="round" />
          <path d="M-5.5 -8L-7 -2" stroke={GINGER_FILL} strokeWidth="5.2" strokeLinecap="round" />
          <path d="M5.5 -8L7 -2" stroke={GINGER_DARK} strokeWidth="9.4" strokeLinecap="round" />
          <path d="M5.5 -8L7 -2" stroke={GINGER_FILL} strokeWidth="5.2" strokeLinecap="round" />
          {/* Scalloped frosting skirt dress */}
          <path
            d="M-8.5 -25.5L8.5 -25.5L15 -8.5c-2.5 2-5.2 2-7.5 0-2.5 2-5 2-7.5 0-2.5 2-5 2-7.5 0-2.3 2-5 2-7.5 0z"
            fill="#F694B8"
            stroke="#A63862"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* White frosting hem trim */}
          <path d="M-13.8 -10.8c2.2 1.8 4.4 1.8 6.8 0 2.2 1.8 4.8 1.8 7 0 2.2 1.8 4.8 1.8 7 0 2.4 1.8 4.6 1.8 6.8 0" stroke="#FFFDF9" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Candy buttons */}
          <circle cx="0" cy="-20.2" r="2.3" fill="#F9DC5C" stroke="#B48112" strokeWidth="1.1" />
          <circle cx="0" cy="-14.4" r="2.3" fill="#FFFDF9" stroke="#C9B8A9" strokeWidth="1.1" />
          {/* Head */}
          <circle cx="0" cy="-38" r="13.2" fill={GINGER_FILL} stroke={GINGER_DARK} strokeWidth="2.2" />
          {/* Wavy white icing hair bangs */}
          <path
            d="M-12.8 -39.5c0.4-7.6 5.8-11.8 12.8-11.8 7 0 12.4 4.2 12.8 11.8-1.8-1.4-4-1.6-5.8-0.2-1.9-1.8-4.6-1.8-7 0-2.4-1.8-5.1-1.8-7 0-1.8-1.4-4-1.2-5.8 0.2z"
            fill="#FFFDF9"
            stroke="#C9B8A9"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Pink hair bow */}
          <g transform="rotate(14 6.5 -49.5)">
            <path d="M6.5 -49.5L0.2 -52.8c-1.1-0.6-2.2 0.2-2.2 1.4v3.8c0 1.2 1.1 2 2.2 1.4z" fill="#F06E9C" stroke="#A63862" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M6.5 -49.5L12.8 -52.8c1.1-0.6 2.2 0.2 2.2 1.4v3.8c0 1.2-1.1 2-2.2 1.4z" fill="#F06E9C" stroke="#A63862" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="6.5" cy="-49.5" r="2.4" fill="#F89AB9" stroke="#A63862" strokeWidth="1.4" />
          </g>
          {/* Cheeks, lashes, blink eyes, icing smile */}
          <circle cx="-7.8" cy="-34.2" r="2.6" fill={CHEEK_PINK} opacity="0.72" />
          <circle cx="7.8" cy="-34.2" r="2.6" fill={CHEEK_PINK} opacity="0.72" />
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <path d="M-7.6 -39.5l-1.4-1.2M7.6 -39.5l1.4-1.2" stroke={GINGER_DARK} strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="-5" cy="-38" r="2.4" fill={EYE_INK} />
            <circle cx="-4.1" cy="-38.9" r="0.95" fill="#FFFFFF" />
            <circle cx="5" cy="-38" r="2.4" fill={EYE_INK} />
            <circle cx="5.9" cy="-38.9" r="0.95" fill="#FFFFFF" />
          </g>
          <path d="M-5.8 -32.6c2 3.5 9.6 3.5 11.6 0" stroke="#FFFDF9" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'mother-gothel': {
      return (
        <>
          {/* Flowing dark storybook cloak */}
          <g
            className="ea-anim-cape"
            style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
          >
            <path
              d="M-11 -26L-20 -1.5c6 2.5 13 3.5 20 3.5s14-1 20-3.5L11 -26z"
              fill="#2B1B28"
              stroke="#1A0F18"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
          {/* Voluminous curly dark hair (behind shoulders & bodice) */}
          <path
            d="M0 -56c4.2 0 7.4 2.2 8.8 5 3.4 0.3 6.2 2.9 6.6 6.4 2.2 1.8 2.8 5 1.8 7.8 2 2.2 2.4 5.8 0.8 8.4 1 2.4 0 5.4-2.2 6.8L-15.8 -21.6c-2.2-1.4-3.2-4.4-2.2-6.8-1.6-2.6-1.2-6.2 0.8-8.4-1-2.8-0.4-6 1.8-7.8 0.4-3.5 3.2-6.1 6.6-6.4 1.4-2.8 4.6-5 8.8-5z"
            fill={GOTHEL_HAIR}
          />
          <path d="M-11 -46c1.6-2.6 4.4-3.8 7.2-3M3.8 -49c2.8-0.8 5.6 0.4 7.2 3M-13.5 -35.5c0.6-2 2.2-3.2 3.8-3.2M9.7 -38.7c1.6 0 3.2 1.2 3.8 3.2" stroke={GOTHEL_HAIR_HI} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Rich burgundy renaissance gown */}
          <path
            d="M-8.5 -27L8.5 -27L14.2 -1c-4.5 1.8-9.2 2.4-14.2 2.4S-9.7 0.8-14.2 -1z"
            fill={GOTHEL_WINE}
            stroke={GOTHEL_WINE_DARK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Gold sash & center gown panel */}
          <path d="M-3.5 -25L3.5 -25L5.2 0.8L-5.2 0.8z" fill="#5D162F" opacity="0.7" />
          <path d="M-8.5 -16c4 2.2 13 2.2 17 0" stroke={GOTHEL_GOLD} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <ellipse cx="0" cy="-14.4" rx="2.8" ry="2.2" fill={GOTHEL_GOLD} stroke={GOTHEL_GOLD_DARK} strokeWidth="1.1" />
          {/* Little hands peeking from sleeves */}
          <circle cx="-11.5" cy="-14" r="3.1" fill={GOTHEL_SKIN} stroke={GOTHEL_SKIN_DARK} strokeWidth="1.4" />
          <circle cx="11.5" cy="-14" r="3.1" fill={GOTHEL_SKIN} stroke={GOTHEL_SKIN_DARK} strokeWidth="1.4" />
          {/* Gold neckline brooch */}
          <ellipse cx="0" cy="-25.4" rx="3.2" ry="2.5" fill={GOTHEL_GOLD} stroke={GOTHEL_GOLD_DARK} strokeWidth="1.2" />
          <circle cx="0" cy="-25.4" r="1.3" fill="#B52B52" />
          {/* Fair warm face */}
          <ellipse cx="0" cy="-38" rx="10.2" ry="11" fill={GOTHEL_SKIN} stroke={GOTHEL_SKIN_DARK} strokeWidth="1.8" />
          {/* Framing side curl bangs */}
          <path d="M-10.2 -38.8c0.6-5 4-8.8 8.6-9.5-1.8 2.2-2.6 4.2-2 6.2-2.2-1-4.5-0.4-6.6 3.3z" fill={GOTHEL_HAIR} />
          <path d="M10.2 -38.8c-0.6-5-4-8.8-8.6-9.5 1.8 2.2 2.6 4.2 2 6.2 2.2-1 4.5-0.4 6.6 3.3z" fill={GOTHEL_HAIR} />
          {/* Rosy cheeks */}
          <ellipse cx="-6.2" cy="-35" rx="2.3" ry="1.6" fill="#F29EA6" opacity="0.6" />
          <ellipse cx="6.2" cy="-35" rx="2.3" ry="1.6" fill="#F29EA6" opacity="0.6" />
          {/* Expressive eyebrows */}
          <path d="M-7.2 -42.4c1.6-1.6 3.8-1.6 5.2-0.2M2 -42.8c1.6-1.6 3.8-1.6 5.2 0.2" stroke={GOTHEL_HAIR} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          {/* Blink eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-4.4" cy="-39.2" r="2.1" fill={EYE_INK} />
            <circle cx="-3.6" cy="-40" r="0.85" fill="#FFFFFF" />
            <circle cx="4.4" cy="-39.2" r="2.1" fill={EYE_INK} />
            <circle cx="5.2" cy="-40" r="0.85" fill="#FFFFFF" />
          </g>
          {/* Confident playful smile */}
          <path d="M-3.5 -32.2c1.9 1.8 5.4 1.6 7.4-1.1" stroke="#A63551" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </>
      );
    }
  }
}

export function BoardFigurePiece({
  token,
  isActive,
  isHopping = false,
  isCelebrating = false,
  isTapped = false,
  hopNonce = 0,
  x,
  y,
  onTap,
}: {
  token: ElephantToken;
  isActive: boolean;
  isHopping?: boolean;
  isCelebrating?: boolean;
  isTapped?: boolean;
  hopNonce?: number;
  x: number;
  y: number;
  onTap?: (token: ElephantToken) => void;
}) {
  const palette = ELEPHANT_COLOR_META[token.color];
  const crownY = CROWN_TOP_OFFSET[token.figure];

  return (
    <g
      className={`ea-figure-token${isActive ? ' is-active' : ''}${isHopping ? ' is-hopping' : ''}${isCelebrating ? ' is-celebrating' : ''}${isTapped ? ' is-tapped' : ''}`}
      style={{ transform: `translate(${x}px, ${y}px)` }}
      role="button"
      tabIndex={0}
      aria-label={`${token.label}${isActive ? ' (am Zug)' : ''}`}
      onClick={() => onTap?.(token)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTap?.(token);
        }
      }}
    >
      {/* Active pulsing ring */}
      {isActive && (
        <ellipse
          cx="0"
          cy="2"
          rx="26"
          ry="11"
          fill="none"
          stroke="#FFFDF7"
          strokeWidth="4"
          className="ea-active-ring"
        />
      )}

      {/* Ground shadow */}
      <ellipse cx="0" cy="3" rx="20" ry="8" fill="rgba(44, 42, 58, 0.22)" />

      {/* Colored player/team pedestal base */}
      <ellipse
        cx="0"
        cy="1"
        rx="17.5"
        ry="6.8"
        fill={palette.hex}
        stroke="#FFFDF7"
        strokeWidth="2.2"
      />

      {/* Active golden halo ring */}
      {isActive && (
        <ellipse
          cx="0"
          cy="2"
          rx="22"
          ry="9.2"
          fill="none"
          stroke="#F7C948"
          strokeWidth="2.8"
        />
      )}

      {/* Dust puff burst on hop */}
      {isHopping && (
        <g className="ea-dust-puff" key={`dust-${hopNonce}`} aria-hidden="true">
          <circle cx="-16" cy="1" r="4.5" fill="#FFFDF7" opacity="0.88" />
          <circle cx="-21" cy="-2.5" r="3" fill="#F2EAD9" opacity="0.78" />
          <circle cx="16" cy="1" r="4.5" fill="#FFFDF7" opacity="0.88" />
          <circle cx="21" cy="-2.5" r="3" fill="#F2EAD9" opacity="0.78" />
        </g>
      )}

      {/* Celebration / tap sparkles */}
      {(isCelebrating || isTapped) && (
        <g className="ea-celebrate-sparkles" key={`spark-${hopNonce}`} aria-hidden="true">
          <path d="M-22 -42l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#F9DC5C" stroke="#C58E0D" strokeWidth="0.9" />
          <path d="M21 -44l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#F694C1" stroke="#B44D78" strokeWidth="0.8" />
          <circle cx="-16" cy="-54" r="2.6" fill="#7BDFF2" />
          <circle cx="17" cy="-55" r="2.4" fill="#8CE5B7" />
        </g>
      )}

      {/* Jump & idle motion layers */}
      <g
        className="ea-figure-jump-layer"
        key={isHopping || isTapped ? `jump-${hopNonce}` : 'rest'}
      >
        <g className="ea-figure-idle-layer">
          {renderFullBodyFigure(token.figure, token.color)}

          {/* Active floating golden crown */}
          {isActive && (
            <g className="ea-active-crown" transform={`translate(0, ${crownY})`}>
              <path
                d="M-8 3L-9.5 -4.5L-4 -0.5L0 -7.5L4 -0.5L9.5 -4.5L8 3z"
                fill="#F7C948"
                stroke="#B48112"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-7.6" r="1.4" fill="#FFF7CC" stroke="#B48112" strokeWidth="0.9" />
              <circle cx="-3.6" cy="0.6" r="1" fill="#EE5D5B" />
              <circle cx="3.6" cy="0.6" r="1" fill="#4EA3E3" />
              <line x1="-7.2" y1="1.8" x2="7.2" y2="1.8" stroke={WARM_INK} strokeWidth="0.7" opacity="0.28" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}
