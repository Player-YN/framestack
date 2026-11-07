import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";
import animatePlugin from "tailwindcss-animate";
import typography from '@tailwindcss/typography';

const config: Config = {
  darkMode: ['class', 'class'],
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  	extend: {
  		fontSize: {
  			display: [
  				'3.5rem',
  				{
  					lineHeight: '1.1',
  					letterSpacing: '-0.02em',
  					fontWeight: '600'
  				}
  			],
  			'display-sm': [
  				'2.5rem',
  				{
  					lineHeight: '1.15',
  					letterSpacing: '-0.02em',
  					fontWeight: '600'
  				}
  			],
  			headline: [
  				'2.25rem',
  				{
  					lineHeight: '1.2',
  					letterSpacing: '-0.01em',
  					fontWeight: '600'
  				}
  			],
  			'headline-sm': [
  				'1.875rem',
  				{
  					lineHeight: '1.25',
  					letterSpacing: '-0.01em',
  					fontWeight: '600'
  				}
  			],
  			title: [
  				'1.5rem',
  				{
  					lineHeight: '1.3',
  					letterSpacing: '-0.01em',
  					fontWeight: '500'
  				}
  			],
  			'title-sm': [
  				'1.25rem',
  				{
  					lineHeight: '1.35',
  					letterSpacing: '-0.005em',
  					fontWeight: '500'
  				}
  			],
  			subtitle: [
  				'1.125rem',
  				{
  					lineHeight: '1.4',
  					fontWeight: '500'
  				}
  			],
  			'body-lg': [
  				'1.125rem',
  				{
  					lineHeight: '1.75'
  				}
  			],
  			body: [
  				'1rem',
  				{
  					lineHeight: '1.75'
  				}
  			],
  			'body-sm': [
  				'0.9375rem',
  				{
  					lineHeight: '1.7'
  				}
  			],
  			caption: [
  				'0.875rem',
  				{
  					lineHeight: '1.5'
  				}
  			],
  			micro: [
  				'0.75rem',
  				{
  					lineHeight: '1.5',
  					letterSpacing: '0.01em'
  				}
  			],
  			overline: [
  				'0.75rem',
  				{
  					lineHeight: '1.5',
  					letterSpacing: '0.1em',
  					fontWeight: '600'
  				}
  			]
  		},
  		fontFamily: {
  			heading: [
  				'var(--font-heading)',
  				'Songti SC',
  				'Noto Serif SC',
  				'PMingLiU',
  				'serif',
                ],
  			body: [
  				'var(--font-body)',
  				'PingFang SC',
  				'Noto Sans SC',
  				'Microsoft YaHei',
                    ...fontFamily.sans
                ],
  			mono: [
  				'var(--font-mono)',
                    ...fontFamily.mono
                ]
  		},
  		colors: {
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			highlight: 'hsl(var(--highlight))',
  			link: 'hsl(var(--link))',
  			caption: 'hsl(var(--caption))',
  			divider: 'hsl(var(--divider))',
  			info: {
  				control: '#E2A01A',
  				export: '#E7A090',
  				autonomy: '#8FBFB0',
  				verified: '#8FCBAA',
  				price: '#E7C27A',
  				ops: '#D2C6B6'
  			},
  			surface: {
  				1: 'hsl(30 21% 11%)',
  				2: 'hsl(34 20% 14%)',
  				3: 'hsl(30 16% 20%)'
  			}
  		},
  		spacing: {
  			section: '6rem',
  			'section-sm': '4rem',
  			'section-xs': '3rem',
  			'content-lg': '3rem',
  			content: '2rem',
  			'content-sm': '1.5rem',
  			'content-xs': '1rem',
  			component: '0.75rem',
  			'component-sm': '0.5rem',
  			gutter: '1.5rem',
  			'gutter-lg': '3rem'
  		},
  		maxWidth: {
  			reading: '45rem',
  			'reading-wide': '55rem',
  			content: '80rem',
  			header: '90rem'
  		},
  		borderRadius: {
  			xl: "calc(var(--radius) + 4px)",
  			lg: "var(--radius)",
  			md: "calc(var(--radius) - 2px)",
  			sm: "calc(var(--radius) - 4px)"
  		},
  		boxShadow: {
  			editorial: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
  			'editorial-md': '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
  			'editorial-lg': '0 10px 15px -3px rgb(0 0 0 / 0.05), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
  			'card-hover': '0 10px 40px -10px rgb(0 0 0 / 0.1)'
  		},
  		transitionDuration: {
  			'250': '250ms',
  			'350': '350ms'
  		},
  		transitionTimingFunction: {
  			editorial: 'cubic-bezier(0.4, 0, 0.2, 1)',
  			'editorial-out': 'cubic-bezier(0, 0, 0.2, 1)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'fade-in': {
  				from: {
  					opacity: '0'
  				},
  				to: {
  					opacity: '1'
  				}
  			},
  			'fade-out': {
  				from: {
  					opacity: '1'
  				},
  				to: {
  					opacity: '0'
  				}
  			},
  			'slide-in-from-top': {
  				from: {
  					transform: 'translateY(-10px)',
  					opacity: '0'
  				},
  				to: {
  					transform: 'translateY(0)',
  					opacity: '1'
  				}
  			},
  			'slide-in-from-bottom': {
  				from: {
  					transform: 'translateY(10px)',
  					opacity: '0'
  				},
  				to: {
  					transform: 'translateY(0)',
  					opacity: '1'
  				}
  			},
  			'slide-in-from-left': {
  				from: {
  					transform: 'translateX(-10px)',
  					opacity: '0'
  				},
  				to: {
  					transform: 'translateX(0)',
  					opacity: '1'
  				}
  			},
  			'slide-in-from-right': {
  				from: {
  					transform: 'translateX(10px)',
  					opacity: '0'
  				},
  				to: {
  					transform: 'translateX(0)',
  					opacity: '1'
  				}
  			},
  			'scale-in': {
  				from: {
  					transform: 'scale(0.95)',
  					opacity: '0'
  				},
  				to: {
  					transform: 'scale(1)',
  					opacity: '1'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'fade-in': 'fade-in 0.3s ease-out',
  			'fade-out': 'fade-out 0.3s ease-out',
  			'slide-in-from-top': 'slide-in-from-top 0.3s ease-out',
  			'slide-in-from-bottom': 'slide-in-from-bottom 0.3s ease-out',
  			'slide-in-from-left': 'slide-in-from-left 0.3s ease-out',
  			'slide-in-from-right': 'slide-in-from-right 0.3s ease-out',
  			'scale-in': 'scale-in 0.2s ease-out'
  		},
  		aspectRatio: {
  			editorial: '16 / 10',
  			card: '4 / 3',
  			hero: '21 / 9',
  			square: '1 / 1'
  		}
  	}
  },
  plugins: [
    typography,
    animatePlugin
  ],
};

export default config;
