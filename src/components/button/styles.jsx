import styled from 'styled-components';

export const ButtonContainer = styled.button`
    padding:10px;
    border: 1px solid black;
    background: ${({ $bg = '#393535ff' }) => $bg};     /* cor de fundo */
    color: ${({ $color = '#fff' }) => $color};
    flex:1;
    cursor:pointer;

    font-size:24px;
    font-weight:700;

    &:hover{
        opacity:0.6;
    }

    i.bi {
        font-size: 18px;   
        background-color:#393535ff;
        color: #fff;  
        line-height:0.5;        
  }
`